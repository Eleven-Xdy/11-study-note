# Agent.md —— 「众目」项目上下文

> 本文件为 AI 编程助手提供项目全貌。在生成或修改代码前请先通读。
> 最后更新：2026-12-02

---

## 一句话定位

「众目」是一款**公共通知无障碍透视工具**——支持两种模式：
1. **真实 AI 模式**：用户上传任意海报图片 → 调 DeepSeek 视觉模型分析 → 返回结构化问题 → 自动跳转到检查屏展示
2. **Mock 演示模式**：从 6 张预置示例通知里挑一张，无需网络、无需 API key

所有屏幕（发布者三屏 / 阅读者 / 代读者）都从**同一份 SampleNotice 数据**驱动，上传 AI 成功后覆盖固定示例。

---

## 技术栈

### 前端（浏览器侧）

| 类别 | 选型 | 备注 |
|---|---|---|
| 框架 | Next.js 15 App Router + React 19 | 客户端组件为主 |
| 语言 | TypeScript 5 严格模式 | tsconfig strict: true |
| 样式 | Tailwind CSS 3 + 设计稿原生 CSS | 扩展色板 + 12 个组件类（.gate-btn / .thumb / .issue / .sim-poster 等） |
| 数据 | TypeScript interface SampleNotice | 手写在 `data/samples.ts` |
| SVG filter | 原生 `<filter>` defs | deutan / protan / tritan 三种色觉差异模拟 |
| 语音朗读 | Web Speech API | 逐 utterance 串行推进 + 当前行高亮 |
| 文件上传 | `FormData` + `URL.createObjectURL` | 本地 blob URL 预览 + fetch `/api/analyze` |

### 后端（Next.js Server Runtime）

| 类别 | 选型 | 备注 |
|---|---|---|
| API | Next.js App Router API Route | `app/api/analyze/route.ts`，runtime="nodejs" |
| AI Provider | DeepSeek Chat Completions | `deepseek-v4-pro`（多模态视觉） |
| 协议 | OpenAI Chat Completions 兼容 | 支持 `image_url` 多模态输入 + `response_format: json_object` |
| 模式切换 | `.env` 的 `AI_MODE` | `mock` → 从预置示例随机挑一张返回；`live` → 调 DeepSeek |
| 限制 | 10MB 图片上限、30s 超时、32 并发 | AbortSignal.timeout |
| 错误处理 | 统一 `{ ok: false, code, message }` | 400 / 413 / 502 三种状态码 |

### ⚠️ 关键配置冲突

**`next.config.mjs` 的 `output: "export"` 和 API Routes 互斥**：

| 模式 | next.config.mjs | 作用 |
|---|---|---|
| **真实 AI 演示（当前）** | 注释掉 `output: "export"` + `trailingSlash` | API Route 可编译，本地 Next.js Runtime |
| **静态导出（答辩备用）** | **加回** `output: "export"` + `trailingSlash: true` | `npm run build` → out.zip 离线演示 |

切换步骤：改 `.env` 的 `AI_MODE=mock` → 加回 next.config 两行 → `npm run build` → 压缩 out/ → TRAE 静态部署。

---

## 目录结构（当前实际结构）

```
TARE创造力大赛/
├── Agent.md                      ← 本文件（项目真相源）
├── BPMN.md                       ← 9 张 Mermaid 流程图
├── PROGRESS.md                   ← 进度台账（跨会话承接）
├── docx/                         ← 设计文档（产品/技术规范）
│   ├── 00OpenDesign提交说明.md
│   ├── 01项目介绍.md
│   ├── 02产品需求方案.md
│   ├── 03开发实施方案.md
│   ├── 04技术设计文档.md
│   └── archive/
├── zhongmu-app/
│   ├── app/
│   │   ├── layout.tsx            ← 根布局（viewportFit: cover + safe-area）
│   │   ├── page.tsx              ← 唯一入口（customSample 状态管理 AI 返回数据）
│   │   ├── globals.css           ← 完整设计稿 CSS + 3 条 colorblind filter
│   │   └── api/
│   │       └── analyze/
│   │           └── route.ts      ← POST /api/analyze（图片 → SampleNotice JSON）
│   ├── components/design/
│   │   ├── PhoneFrame.tsx        ← 390×844 手机框 + SVG filter defs
│   │   ├── GateScreens.tsx       ← Gate / SampleGate / ReaderGate / CbGate
│   │   └── DesignScreens.tsx     ← PublishingUpload / PublishingCheck / PublishingFix / ReaderView / ProxyCard
│   ├── data/
│   │   └── samples.ts            ← 6 张预置虚构通知 + ALL_SAMPLES[]
│   ├── next.config.mjs           ← output: export 已注释（有冲突说明）
│   ├── tailwind.config.ts        ← 扩展色板（blue/amber/violet/teal + soft）
│   ├── tsconfig.json             ← strict: true
│   ├── .env                       ← AI_MODE=live + DeepSeek 配置（已排 gitignore）
│   ├── .env.example               ← 模板
│   ├── .gitignore
│   ├── package.json
│   └── postcss.config.mjs
```

**已清理的旧代码**（回收站，**不要恢复**）：
`components/flow/`、`components/lens/`、`components/rebuild/`、`components/result/`、`components/mobile/`、`components/PosterView.tsx`、`lib/`（ai/、schemas、errors、workflow、audit-store、api-client 等全部）、`app/api/roles/`（废弃）、`data/samples/`（旧目录）、`tests/`、`screenshots/`、`playwright.config.ts`、`vitest.config.ts`

---

## API 规格

### POST /api/analyze

**请求**：multipart/form-data（推荐）或 JSON（含 `imageBase64` 字段）
**返回**：
```jsonc
{
  "ok": true,
  "mode": "live",              // "live" 或 "mock"
  "notice": { ...SampleNotice }
}
```

**错误**：
```jsonc
{ "ok": false, "code": "NO_IMAGE|PARSE_FAIL|EMPTY_IMAGE|IMAGE_TOO_LARGE|AI_FAIL", "message": "..." }
```

**强制约束**：
- Live 模式：`AI_BASE_URL` / `AI_API_KEY` / `AI_MODEL` 三个环境变量**必须都配置**，否则直接抛 `AI_FAIL`，不回退 mock
- Mock 模式：从 `ALL_SAMPLES[]` 里随机挑一张返回，适合断网演示

### SampleNotice 数据结构（唯一真相源）

```ts
interface SampleNotice {
  id: string;                    // activity | enroll | procedure | campus | emergency | policy
  name: string;                  // 中文显示名
  title: string;                  // 通知主标题
  subtitle: string;               // 发布方/落款
  category: string;               // 活动|报名|办事|校园服务|紧急提示|政策
  thumbRows: { label, text, isKey?, problem? }[];  // 海报预览行（支持 hidden/blur/small/color）
  issues: { severity, num, title, desc, fix }[];    // 无障碍问题（critical|warn|info）
  fixedRows: { label, text }[];                    // 修改后的版本行
  posterLines: { label, text, isKey? }[];          // 阅读者视角
  disappears: { forRtype, text }[];                // 每种阅读类型容易漏的
  proxyConfirm: string[];                          // 代读者确认项
  proxySay: string;                                // 代读者朗读稿
  proxyCheck: string[];                            // 代读者核对项
  proxyPlain: string;                              // 代读者纯文字复制版
}
```

所有屏幕从同一份 sample 数据驱动。切换示例 / 上传 AI 成功 / 返回首页 都通过 `page.tsx` 的 `customSample` 状态管理。

---

## DeepSeek 配置

**当前 `.env`**：
```
AI_MODE=live
AI_BASE_URL=https://api.deepseek.com/v1
AI_API_KEY=sk-d29027dcb9564bbf8a36b86757dd79fe
AI_MODEL=deepseek-v4-pro
```

**关键记录**：
- OpenAI 官方 `api.openai.com` 国内直连 403（需要本地代理但 Next.js API Route 不继承系统代理）
- 硅基流动 / 阿里云百炼 / OpenAI 代理这个 key 都是 401（不是他们的 key）
- DeepSeek 官方 `api.deepseek.com/v1` 通了 ✅
- 模型列表：`deepseek-chat`（纯文字）和 `deepseek-v4-pro`（多模态视觉）
- 视觉模型名试错：`deepseek-vl2` 400，`deepseek-v4-pro` ✅

**API Route 实现要点**（`app/api/analyze/route.ts`）：
- SYSTEM_PROMPT：明确要求识别标题、发布方、类别、关键字段、无障碍问题
- `coerceToSampleNotice()`：AI 不需要知道 SampleNotice 的字段名，只要能 coerce 过来就行；缺失字段有合理默认值
- 强制 `response_format: { type: "json_object" }` + 去掉 ```json 包裹

---

## 屏幕结构（Gate 驱动）

```
Gate（身份选择）
├── SampleGate（6 张预置示例选择）
│   └── 发布者 → p-upload（上传图片 → 自动调 API）
│       → 成功自动跳 p-check（AI 返回的问题卡）
│       → p-fix（修改后版本）
│   └── 代读者 → x-card（字号 A± + script-card + plain-box 复制）
│   └── 阅读者 → ReaderGate → CbGate（色觉差异选哪种）→ r-view
│       └── 色觉 SVG filter（#cb-deutan / #cb-protan / #cb-tritan）
│       └── 朗读逐行高亮 + 字号 A± + 高对比

底部导航：按角色动态显示（发布者 3 tab / 阅读者 1 tab / 代读者 1 tab）
```

---

## 设计系统

### 视觉
- **不是 AI 产品皮肤**。核心意象是「一张正在被校对的通知」
- 浅纸色校样页承载定位、旁注和问题
- 四角登记线代替眼睛、机器人、魔法棒图标
- 不使用紫色渐变、玻璃拟态、装饰性光晕

### 移动端优先
- 设计画布 390×844，最低完整支持 360px
- `.phone { max-width: calc(100vw - 16px); max-height: calc(100vh - 36px) }`
- body padding 用 `env(safe-area-inset-top/bottom)`
- `.badge` / `.btn-small` 触摸目标 `min-height: 44px`
- `.bottom-nav button { flex: 1 1 0 }` 按实际按钮数均匀分布

### 色板（tailwind.config.ts 自定义）
```
--paper: #ffffff    --ink: #1a1a1a     --muted: #5c5c5c
--rule: #e3e3e3     --accent: #c8102e   --accent-soft: #fbe9ec
--ok: #1f6f43       --warning: #b45309
--blue / --blue-soft       发布者
--amber / --amber-soft     阅读者
--violet / --violet-soft   代读者
--teal / --teal-soft       阅读障碍
```

---

## 常用命令

在 `zhongmu-app/` 目录下执行：

| 命令 | 作用 |
|---|---|
| `npm run dev` | 开发服务器 + API Route（http://localhost:3000） |
| `npm run build` | 生产构建（当前会包含 API Route → Node.js Runtime） |
| `npm run build` + next.config 加回 export | 静态导出 → out.zip（答辩备用） |
| `npm run lint` | ESLint（零错误零警告） |
| `npm run typecheck` | TypeScript 严格检查 |

---

## 开发守则

1. **先读 PROGRESS.md**——它是跨会话承接的进度台账，Agent.md 是项目真相源。
2. **不恢复回收站里的旧代码**（lib/、app/api/roles/、Zustand store、状态机等）。要接功能直接在当前结构里新建。
3. **所有屏幕从 sample 数据驱动**——新增示例 → 只改 `data/samples.ts`，组件不需要改。
4. **视觉真相源是 OpenDesign index.html**——CSS 类名优先复用设计稿的（`.gate-btn` / `.thumb` / `.issue` 等）。
5. **next.config.mjs 切换要同步更新 .env 的 AI_MODE**——静态导出时把 AI_MODE 改成 mock（API Route 不可用）。
6. **图片格式**——DeepSeek 视觉模型对合成 PNG（System.Drawing 生成）识别不好；真实海报图（手机拍照下载）效果好。
7. **静态导出前必须跑 typecheck**——改完 next.config 立刻 `npm run typecheck` 确认没有 API Route 被阻塞。
8. **手机测试**——至少在 360px 和 390px 宽度下验证，无横向滚动。

---

## 部署交付物

### 当前 TRAE Site（API 模式）

| 项 | 值 |
|---|---|
| URL | **https://37n9f6oy24bpzsmxwo4.traesite.cn** |
| Site ID | `37n9f6oy24bpzsmxwo4` |
| Deployment ID | `dep_6b0fcb3baa0593ed19f02a77` |
| 可见性 | public（已开放访问） |
| 部署方式 | static-web（注意：API Route 在 Next.js Runtime） |

### 答辩时离线演示包（待生成）

切换步骤：
```powershell
# 1. .env 改 AI_MODE=mock
# 2. next.config.mjs 加回 output: "export" + trailingSlash: true
# 3. npm run build
# 4. Compress-Archive -Path "out\*" -DestinationPath zhongmu-static.zip
# 5. TRAE 静态部署（无需 API Route）
```

### OpenDesign 设计稿源码（视觉真相源）

**本地路径**：`C:\Users\Lenovo\AppData\Roaming\Open Design\namespaces\release-stable-win\data\projects\51e1b518-c616-4f9c-a326-a5306ea2d658`

---

## 已知边界

- **DeepSeek 国内直连通，OpenAI 官方不行**（403 + Next.js 不继承系统代理）
- `coerceToSampleNotice()` 可能给缺失字段合理默认值——不是完整的 AI 输出校验
- .env 的 API key 已提交 gitignore，**禁止提交**
- 6 张预置示例是原创虚构内容，不是真实海报截图
- 阅读者的「模拟海报」是 CSS filter 近似，不代表医学诊断
- 比赛截止：2026-12-25

---

## 已完成（2026-12-02）

- ✅ 9 屏 Gate → 3 角色 → 所有屏幕 1:1 还原设计稿
- ✅ 6 张原创虚构示例通知（预置 + AI 可覆盖）
- ✅ 色觉差异 SVG filter（deutan/protan/tritan）
- ✅ 语音朗读逐行高亮
- ✅ 真机适配（360/390/414 × 9 项检查 = 27/27 PASS）
- ✅ 前后端完整打通：上传 → DeepSeek `deepseek-v4-pro` → 自动跳检查屏
- ✅ Mock/live 双模式切换（`.env` 的 AI_MODE）
- ✅ typecheck + lint 零错误
- ✅ TRAE 公网部署（public）

## 待办（PROGRESS.md 里有详细清单）

- [ ] A4 录制完整演示视频（建议路径：Gate → 发布者 → 上传真实海报 → 自动跳检查屏 → 查看问题卡 → 阅读者绿色弱 → 朗读 → 代读者）
- [ ] A5 写答辩 PPT（15-20 页）
- [ ] A6 docx/ 文档对齐（04技术设计文档.md 仍描述旧 AI 后端架构）
- [ ] B1 新增 3-4 张预置示例
- [ ] B2 代读者"复制 markdown"按钮
- [ ] B3 阅读者"打印"按钮 + @media print
- [ ] P2 静态导出备用包（切换 next.config）
