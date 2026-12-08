import { NextResponse } from "next/server";
import type { SampleNotice } from "@/data/samples";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type AIMode = "mock" | "live";

/** 后端统一的错误响应 */
function err(status: number, code: string, message: string) {
  return NextResponse.json({ ok: false, code, message }, { status });
}

/**
 * POST /api/analyze
 * body: multipart/form-data 里的 image 字段，或 JSON 的 imageBase64 字段
 * 返回: SampleNotice 兼容的 JSON（前端 DesignScreens 直接消费）
 */
export async function POST(req: Request) {
  const contentType = req.headers.get("content-type") ?? "";
  let imageBytes: Uint8Array;
  let imageMime = "image/jpeg";

  try {
    if (contentType.includes("multipart/form-data")) {
      const fd = await req.formData();
      const file = fd.get("image");
      if (!(file instanceof File)) {
        return err(400, "NO_IMAGE", "缺少 image 字段");
      }
      imageBytes = new Uint8Array(await file.arrayBuffer());
      imageMime = file.type || "image/jpeg";
    } else {
      const json = await req.json().catch(() => ({}));
      const b64: string | undefined = json.imageBase64;
      if (!b64) return err(400, "NO_IMAGE", "缺少 imageBase64 字段");
      const stripped = b64.replace(/^data:image\/\w+;base64,/, "");
      imageBytes = new Uint8Array(Buffer.from(stripped, "base64"));
    }
  } catch (e) {
    return err(400, "PARSE_FAIL", `图片解析失败：${(e as Error).message}`);
  }

  if (imageBytes.length === 0) return err(400, "EMPTY_IMAGE", "图片为空");
  if (imageBytes.length > 10 * 1024 * 1024) {
    return err(413, "IMAGE_TOO_LARGE", "图片超过 10MB，请先压缩");
  }

  // === 选择 provider ===
  const mode: AIMode = (process.env.AI_MODE as AIMode) ?? "mock";
  let result: SampleNotice;

  if (mode === "live") {
    try {
      result = await callLiveProvider(imageBytes, imageMime);
    } catch (e) {
      return err(502, "AI_FAIL", `AI 调用失败：${(e as Error).message}`);
    }
  } else {
    // mock 模式：从预置示例里随机挑一张（比赛断网时演示用）
    const { ALL_SAMPLES } = await import("@/data/samples");
    const idx = Math.floor(Math.random() * ALL_SAMPLES.length);
    result = ALL_SAMPLES[idx];
  }

  return NextResponse.json({ ok: true, mode, notice: result });
}

/* -------------------------------------------------------------------------- */
/*                              Live Provider                                  */
/* -------------------------------------------------------------------------- */

async function callLiveProvider(
  bytes: Uint8Array,
  mime: string
): Promise<SampleNotice> {
  const baseUrl = process.env.AI_BASE_URL;
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL;

  if (!baseUrl || !apiKey || !model) {
    throw new Error(
      "AI_MODE=live 但缺少 AI_BASE_URL / AI_API_KEY / AI_MODEL 环境变量"
    );
  }

  const b64 = Buffer.from(bytes).toString("base64");

  // 多模态（视觉）接口的 Chat Completions 格式
  const resp = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.1,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: { url: `data:${mime};base64,${b64}` },
            },
            {
              type: "text",
              text: "请按上面的 schema 返回 JSON，不要输出额外解释文字。",
            },
          ],
        },
      ],
    }),
    signal: AbortSignal.timeout(90_000),
  });

  if (!resp.ok) {
    const text = await resp.text().catch(() => "");
    throw new Error(`AI 接口返回 ${resp.status}: ${text.slice(0, 200)}`);
  }

  const data = await resp.json();
  const raw: string | undefined = data?.choices?.[0]?.message?.content;
  if (!raw) throw new Error("AI 返回内容为空");

  // 去掉可能存在的 ```json ``` 包裹
  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  const parsed = JSON.parse(cleaned);
  return coerceToSampleNotice(parsed);
}

/**
 * 把 AI 返回的自由 JSON 结构对齐到 SampleNotice
 * AI 不需要知道 SampleNotice 的全部字段名——只要能 coerce 过来就行
 */
function coerceToSampleNotice(raw: Record<string, unknown>): SampleNotice {
  const pick = (ks: string[]): unknown => {
    for (const k of ks) {
      if (k in raw) return raw[k];
    }
    return undefined;
  };

  const titleRaw = String(pick(["title", "主标题", "标题"]) ?? "").trim();
  const subtitleRaw = String(
    pick(["subtitle", "publisher", "发布方", "落款"]) ?? ""
  ).trim();
  const categoryRaw = String(pick(["category", "类别", "类型"]) ?? "").trim();

  // 关键：空值必须 fallback，否则后续页面全是空白
  const title = titleRaw || "（AI 未能识别标题，请人工核对）";
  const subtitle = subtitleRaw || "（未识别）";
  const category = categoryRaw || "活动";

  // 行：AI 可能给 rows / fields / lines，每项有 label + text
  const rawRows = (pick(["fields", "rows", "lines", "行"]) as
    | Array<Record<string, unknown>>
    | undefined) ?? [];
  const thumbRows = rawRows
    .map((r) => ({
      label: String(r.label ?? r.key ?? r.字段 ?? ""),
      text: String(r.text ?? r.value ?? r.内容 ?? ""),
      isKey: Boolean(r.isKey ?? r.key ?? r.关键信息),
    }))
    .filter((r) => r.label || r.text);

  // 问题
  const rawIssues = (pick(["issues", "problems", "findings", "问题"]) as
    | Array<Record<string, unknown>>
    | undefined) ?? [];
  const sevMap: Record<string, "critical" | "warn" | "info"> = {
    critical: "critical",
    severe: "critical",
    high: "critical",
    warn: "warn",
    warning: "warn",
    medium: "warn",
    info: "info",
    low: "info",
  };
  const issues = rawIssues.map((issue, i) => ({
    severity: sevMap[
      String(issue.severity ?? issue.level ?? issue.严重程度 ?? "")
    ] ?? "warn",
    num: String(issue.num ?? i + 1),
    title: String(issue.title ?? issue.name ?? issue.标题 ?? "无障碍问题"),
    desc: String(issue.desc ?? issue.description ?? issue.描述 ?? ""),
    fix: String(issue.fix ?? issue.suggestion ?? issue.建议 ?? ""),
  }));

  // 代读者字段（AI 可能给，也可能不给——不给就用默认占位）
  const proxyConfirm = (pick(["proxyConfirm", "confirm", "确认项"]) as
    | string[]
    | undefined) ?? [
    "活动时间和地点",
    "是否需要报名，怎么报",
  ];
  const proxySay = String(
    pick(["proxySay", "say", "朗读稿"]) ?? "（由代读者自己朗读，请核对原通知内容）"
  );
  const proxyCheck = (pick(["proxyCheck", "checks", "核对项"]) as
    | string[]
    | undefined) ?? [
    "原通知可能有的小字备注",
  ];
  const proxyPlain = String(pick(["proxyPlain", "plain"]) ?? "");

  return {
    id: "activity",
    name: title,
    title,
    subtitle,
    category,
    thumbRows: thumbRows.length
      ? thumbRows
      : [
          { label: "标题", text: title, isKey: true },
          { label: "发布方", text: subtitle || "（未识别）" },
        ],
    issues: issues.length
      ? issues
      : [
          {
            severity: "info",
            num: "1",
            title: "请检查原通知",
            desc: "AI 未发现明显问题，但建议人工逐行核对关键信息。",
            fix: "确认时间、地点、联系方式等都能看清。",
          },
        ],
    fixedRows: thumbRows.map((r) => ({
      label: r.label,
      text: r.text,
    })),
    posterLines: thumbRows.map((r) => ({
      label: r.label,
      text: r.text,
      isKey: r.isKey,
    })),
    disappears: [
      { forRtype: "quick", text: "非关键行容易被手机速览跳过" },
      { forRtype: "lowvision", text: "小字印刷、浅灰字色的内容" },
      { forRtype: "load", text: "长段落中的次要信息" },
      { forRtype: "colorblind", text: "取决于具体色觉差异类型" },
    ],
    proxyConfirm,
    proxySay,
    proxyCheck,
    proxyPlain,
  };
}

const SYSTEM_PROMPT = `你是公共通知无障碍检查工具「众目」的后端分析器。
请接收一张通知海报图片，按以下 JSON schema 返回分析结果。

只返回 JSON，不要输出 markdown、解释、代码块。

schema:
{
  "title": "通知主标题",
  "subtitle": "发布方/落款",
  "category": "活动|报名|办事|校园服务|紧急提示|政策",
  "fields": [
    {"label": "时间|地点|报名|截止日期|联系|咨询|材料|注意事项", "text": "实际内容", "isKey": true|false}
  ],
  "issues": [
    {"severity": "critical|warn|info", "num": "1", "title": "简短问题名", "desc": "详细描述", "fix": "修改建议"}
  ],
  "proxyConfirm": ["帮忙确认的事项..."],
  "proxySay": "给代读者朗读的完整文本稿",
  "proxyCheck": ["需要回到原通知核对的地方"],
  "proxyPlain": "代读者纯文字说明卡完整文本"
}

重点关注：
- 关键信息（时间、地点、报名、截止日期、联系）字号是否足够大、是否够清晰
- 颜色是否单独承载关键含义（色觉差异者看不清）
- 文字是否有被印章、装饰元素遮挡
- 紧急程度是否有明确的大号前缀标注
- 长句是否拆成短句
- 联系方式是否在明显位置、字号是否够

severity 判定：
- critical：可能导致关键信息丢失（印章遮挡、截止日期在 8pt 小字、紧急只靠红色）
- warn：阅读负担高（长句、颜色承载、层级混乱）
- info：可改进但不影响核心理解`;
