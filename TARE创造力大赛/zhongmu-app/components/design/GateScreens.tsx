"use client";

import type { SampleNotice, SampleCategory } from "@/data/samples";

type Role = "publisher" | "reader" | "proxy";
type RType = "lowvision" | "colorblind" | "load" | "quick";
type CBType = "deutan" | "protan" | "tritan";

export function Gate({
  onPick,
  show,
}: {
  onPick: (role: Role) => void;
  show: boolean;
}) {
  if (!show) return null;
  return (
    <section className="gate" data-screen="gate">
      <div className="home-hero">
        <svg className="home-mark" width="44" height="44" viewBox="0 0 44 44" aria-hidden="true" focusable="false">
          <path
            d="M4 12V4h8M32 4h8v8M40 32v8h-8M12 40H4v-8"
            fill="none"
            stroke="#c8102e"
            strokeWidth="3"
          />
        </svg>
        <div>
          <div className="home-title">众目</div>
          <div className="home-sub">让每一份通知，都能被看清、读懂、说明白</div>
        </div>
      </div>
      <h2>你是谁？</h2>
      <p className="lead">选择后进入对应页面。下次打开会重新选择。</p>
      <div className="home-steps">
        <div className="home-step" style={{ background: "var(--blue-soft)" }}>
          <b>1</b>选身份
        </div>
        <div className="home-step" style={{ background: "var(--amber-soft)" }}>
          <b>2</b>选情况
        </div>
        <div className="home-step" style={{ background: "var(--green-soft)" }}>
          <b>3</b>看结果
        </div>
      </div>
      <button type="button" className="gate-btn" data-pick="publisher" onClick={() => onPick("publisher")}>
        <b>发布者</b>
        <small>发布活动或通知，检查哪里可能被忽略</small>
      </button>
      <button type="button" className="gate-btn" data-pick="reader" onClick={() => onPick("reader")}>
        <b>阅读者</b>
        <small>自己阅读通知，看看哪些信息可能看不清</small>
      </button>
      <button type="button" className="gate-btn" data-pick="proxy" onClick={() => onPick("proxy")}>
        <b>代读者</b>
        <small>帮长者或阅读困难者读通知，生成说明卡</small>
      </button>
    </section>
  );
}

export function SampleGate({
  samples,
  onPick,
  onBack,
  show,
}: {
  samples: SampleNotice[];
  onPick: (id: SampleCategory) => void;
  onBack: () => void;
  show: boolean;
}) {
  if (!show) return null;
  return (
    <section className="gate" data-screen="sample-gate">
      <button type="button" className="btn-small back" onClick={onBack}>返回</button>
      <h2>选一张示例通知</h2>
      <p className="lead">共 6 张不同场景的原创虚构通知，每张都有独特的无障碍问题。</p>
      {samples.map((s) => (
        <button
          key={s.id}
          type="button"
          className="gate-btn"
          data-sample={s.id}
          onClick={() => onPick(s.id)}
        >
          <b>{s.name}</b>
          <small>
            {s.category} · {s.issues.length} 处无障碍问题
            {s.thumbRows.find((r) => r.problem)
              ? ` · 含 ${s.thumbRows.filter((r) => r.problem).length} 处视觉陷阱`
              : ""}
          </small>
        </button>
      ))}
    </section>
  );
}

export function ReaderGate({
  onPick,
  onBack,
  show,
}: {
  onPick: (rtype: RType) => void;
  onBack: () => void;
  show: boolean;
}) {
  if (!show) return null;
  return (
    <section className="gate" data-screen="reader-gate">
      <button type="button" className="btn-small back" onClick={onBack}>返回</button>
      <h2>你的阅读情况是？</h2>
      <p className="lead">选择一项，页面会按这种情况显示。</p>
      <button type="button" className="gate-btn" data-rtype="lowvision" onClick={() => onPick("lowvision")}>
        <b>低视力</b>
        <small>小字和次要信息容易看不见</small>
      </button>
      <button type="button" className="gate-btn" data-rtype="colorblind" onClick={() => onPick("colorblind")}>
        <b>色觉差异（如红绿色盲）</b>
        <small>某些颜色的标记难以区分，会先询问类型</small>
      </button>
      <button type="button" className="gate-btn" data-rtype="load" onClick={() => onPick("load")}>
        <b>阅读障碍</b>
        <small>难以逐行追踪文字，可用语音朗读并逐行高亮</small>
      </button>
      <button type="button" className="gate-btn" data-rtype="quick" onClick={() => onPick("quick")}>
        <b>手机快速浏览</b>
        <small>只看标题和关键行，次要信息容易漏掉</small>
      </button>
    </section>
  );
}

export function CbGate({
  onPick,
  onBack,
  show,
}: {
  onPick: (cb: CBType) => void;
  onBack: () => void;
  show: boolean;
}) {
  if (!show) return null;
  return (
    <section className="gate" data-screen="cb-gate">
      <button type="button" className="btn-small back" onClick={onBack}>返回</button>
      <h2>是哪一种色觉差异？</h2>
      <p className="lead">不确定可以选&quot;不清楚&quot;，页面会先按最常见的绿色弱显示。这只是近似预览，不代表医学诊断。</p>
      <button type="button" className="gate-btn" data-cb="deutan" onClick={() => onPick("deutan")}>
        <b>绿色弱</b>
        <small>最常见，绿色与红色、棕色、黄色容易混在一起</small>
      </button>
      <button type="button" className="gate-btn" data-cb="protan" onClick={() => onPick("protan")}>
        <b>红色弱</b>
        <small>红色显得偏暗，红色与深绿、黑色容易混在一起</small>
      </button>
      <button type="button" className="gate-btn" data-cb="tritan" onClick={() => onPick("tritan")}>
        <b>蓝黄色弱</b>
        <small>较少见，蓝色与绿色、黄色与浅灰容易混在一起</small>
      </button>
      <button type="button" className="gate-btn" data-cb="deutan" onClick={() => onPick("deutan")}>
        <b>不清楚</b>
        <small>先按最常见的绿色弱显示</small>
      </button>
    </section>
  );
}
