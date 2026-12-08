"use client";

import { useMemo, useRef, useState } from "react";
import type { SampleNotice } from "@/data/samples";
import { useAnalyzeUpload } from "./useAnalyzeUpload";

/* ==========================================================================
 * 发布者三屏
 * ========================================================================== */

export function PublishingUpload({
  sample,
  onShowCheck,
  onAnalyzed,
}: {
  sample: SampleNotice | null;
  onShowCheck: () => void;
  onAnalyzed?: (result: SampleNotice) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { imgUrl, imgMeta, uploading, uploadError, handleUpload, clear } =
    useAnalyzeUpload((result) => {
      onAnalyzed?.(result);
      onShowCheck();
    });

  function reset() {
    clear();
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <section className="screen active" data-pane="publisher" data-screen="p-upload">
      <h2>上传你的通知</h2>
      <p className="lead">活动海报、校园通知或社区公告都可以。AI 会自动识别版式问题。</p>
      <label className="upload-zone">
        点击选择图片，或拍照
        <br />
        <span className="small">支持 JPG / PNG · 自动分析无障碍问题</span>
        <input ref={inputRef} type="file" accept="image/*" onChange={handleUpload} />
      </label>
      {imgUrl ? (
        <div className="preview-box">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imgUrl} alt="你上传的通知预览" />
          <div className="meta">{imgMeta}</div>
          {uploading ? (
            <div className="analyzing"><b>AI 分析中…</b> 请稍候，大约 20-30 秒</div>
          ) : uploadError ? (
            <div className="analyzing" style={{ color: "var(--accent)" }}><b>分析失败</b>：{uploadError}</div>
          ) : (
            <div className="analyzing" style={{ color: "var(--ok)" }}><b>分析完成</b>，自动跳到了检查屏</div>
          )}
          <div className="row">
            <button type="button" className="btn-small" onClick={reset}>清除图片</button>
          </div>
        </div>
      ) : sample ? (
        <div className="hint" style={{ background: "#eef7f1", padding: 12, borderRadius: 8, marginTop: 12, color: "var(--ok)" }}>
          <b>已有 AI 分析结果</b>
          <div className="small" style={{ marginTop: 4 }}>
            {sample.title} · 点击下面按钮继续查看，或上传新海报覆盖。
          </div>
        </div>
      ) : (
        <div className="hint" style={{ background: "#f7f7f7", padding: 12, borderRadius: 8, marginTop: 12 }}>
          <b>还没有上传海报</b>
          <div className="small" style={{ marginTop: 4, color: "var(--muted)" }}>
            选一张你要发布的通知海报，AI 会帮你检查哪些信息可能看不清。
          </div>
        </div>
      )}

      {sample && !uploading ? (
        <button type="button" className="btn-primary" onClick={onShowCheck}>继续查看检查结果</button>
      ) : null}
    </section>
  );
}

export function PublishingCheck({
  sample,
  onShowFix,
  active = true,
}: {
  sample: SampleNotice;
  onShowFix: () => void;
  active?: boolean;
}) {
  return (
    <section className={`screen ${active ? "active" : ""}`} data-pane="publisher" data-screen="p-check">
      <h2>发布前检查</h2>
      <p className="lead">共发现 {sample.issues.length} 处可能影响阅读的问题。</p>
      <div className="thumb">
        <div className="t">{sample.title}</div>
        {sample.thumbRows.map((r, i) => (
          <div key={i} className={`r ${r.isKey ? "key" : ""}`}>
            <b>{r.label}</b>{r.text}
          </div>
        ))}
      </div>
      {sample.issues.map((issue, i) => (
        <div key={i} className={`issue ${issue.severity === "critical" ? "critical" : ""}`}>
          <div className="h">{issue.num}. {issue.title}</div>
          <div className="d">{issue.desc}</div>
          <div className="fix">建议：{issue.fix}</div>
        </div>
      ))}
      <button type="button" className="btn-primary" onClick={onShowFix}>查看修改后的版本</button>
    </section>
  );
}

export function PublishingFix({ sample, active = true }: { sample: SampleNotice; active?: boolean }) {
  return (
    <section className={`screen ${active ? "active" : ""}`} data-pane="publisher" data-screen="p-fix">
      <h2>修改后的版本</h2>
      <p className="lead">按建议调整后，关键信息集中在上半部分，适合贴在公告栏或发到群里。</p>
      <div className="thumb">
        <div className="t">{sample.title}</div>
        {(sample.fixedRows.length ? sample.fixedRows : sample.thumbRows).map((r, i) => (
          <div key={i} className="r key">
            <b>{r.label}</b><b style={{ color: "#111" }}>{r.text}</b>
          </div>
        ))}
      </div>
      <div className="issue" style={{ borderLeftColor: "var(--ok)", background: "#eef7f1" }}>
        <div className="h" style={{ color: "var(--ok)" }}>已解决</div>
        <div className="d">{sample.fixedNote ?? sample.issues.map((i) => i.fix).join("；")}</div>
      </div>
    </section>
  );
}

/* ==========================================================================
 * 阅读者
 * ========================================================================== */

type RType = "lowvision" | "colorblind" | "load" | "quick";
type CBType = "deutan" | "protan" | "tritan";

export function ReaderView({
  sample,
  rtype,
  cbtype,
  onChangeType,
  onAnalyzed,
}: {
  sample: SampleNotice | null;
  rtype: RType;
  cbtype: CBType;
  onChangeType: () => void;
  onAnalyzed?: (result: SampleNotice) => void;
}) {
  const [hc, setHc] = useState(false);
  const [fs, setFs] = useState(16);
  const [speakingIdx, setSpeakingIdx] = useState(-1);
  const uploadRef = useRef<HTMLInputElement | null>(null);
  const { imgUrl, imgMeta, uploading, uploadError, handleUpload, clear } =
    useAnalyzeUpload((result) => onAnalyzed?.(result));

  const simClass = useMemo(() => {
    const c = new Set<string>();
    if (rtype === "lowvision") c.add("lowvision");
    if (rtype === "load") c.add("load");
    if (rtype === "quick") c.add("quick");
    if (rtype === "colorblind") c.add(`cb-${cbtype}`);
    if (hc) c.add("hc");
    return Array.from(c).join(" ");
  }, [rtype, cbtype, hc]);

  const speakAll = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !sample) return;
    window.speechSynthesis.cancel();
    const lines = sample.posterLines.length ? sample.posterLines : sample.thumbRows;
    if (!lines.length) return;
    let i = 0;
    const speakNext = () => {
      if (i >= lines.length) { setSpeakingIdx(-1); return; }
      const u = new SpeechSynthesisUtterance(`${lines[i].label}：${lines[i].text}`);
      u.lang = "zh-CN";
      u.onstart = () => setSpeakingIdx(i);
      u.onend = () => { i++; speakNext(); };
      u.onerror = () => { setSpeakingIdx(-1); };
      window.speechSynthesis.speak(u);
    };
    speakNext();
  };

  const goneItem = sample?.disappears.find((d) => d.forRtype === rtype)?.text ?? "取决于阅读条件";

  return (
    <section className="screen active" data-pane="reader" data-screen="r-view">
      <h2>阅读者预览</h2>
      <p className="lead">按你选择的阅读情况显示，看哪些信息最先看不见。</p>

      <div className="panel panel-op">
        <div className="panel-tag">① 上传 + 设置 + 朗读</div>
        <label className="upload-zone">
          点击选择你要读的通知，或拍照
          <br />
          <span className="small">支持 JPG / PNG · 自动调用 AI 分析</span>
          <input ref={uploadRef} type="file" accept="image/*" onChange={handleUpload} />
        </label>
        {imgUrl ? (
          <div className="preview-box" style={{ padding: 8 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imgUrl} alt="你上传的通知" style={{ maxHeight: 120 }} />
            <div className="meta">{imgMeta}</div>
            {uploading ? (
              <div className="analyzing"><b>AI 分析中…</b></div>
            ) : uploadError ? (
              <div className="analyzing" style={{ color: "var(--accent)" }}><b>分析失败</b>：{uploadError}</div>
            ) : (
              <div className="analyzing" style={{ color: "var(--ok)" }}><b>分析完成</b>，下方已更新</div>
            )}
            <div className="row">
              <button type="button" className="btn-small" onClick={() => { clear(); if (uploadRef.current) uploadRef.current.value = ""; }}>清除</button>
            </div>
          </div>
        ) : null}
        <div className="reader-tools">
          <span className="lbl">
            当前：{rtype === "lowvision" ? "低视力" : rtype === "load" ? "阅读障碍" : rtype === "quick" ? "手机速览" : `色觉差异-${cbtype}`}
          </span>
          <button type="button" className="btn-small" onClick={onChangeType}>更改</button>
          <button type="button" className={`btn-small ${fs <= 14 ? "on" : ""}`} onClick={() => setFs(Math.max(12, fs - 2))}>A−</button>
          <button type="button" className={`btn-small ${fs >= 18 ? "on" : ""}`} onClick={() => setFs(Math.min(24, fs + 2))}>A+</button>
          <button type="button" className={`btn-small ${hc ? "on" : ""}`} onClick={() => setHc((v) => !v)}>高对比</button>
        </div>
        <div className="speak-bar">
          <div className="row">
            <button type="button" className="btn-small" onClick={speakAll} disabled={!sample}>朗读</button>
            <button type="button" className="btn-small" onClick={() => window.speechSynthesis?.pause()} disabled={speakingIdx < 0}>暂停</button>
            <button type="button" className="btn-small" onClick={() => { window.speechSynthesis?.cancel(); setSpeakingIdx(-1); }} disabled={speakingIdx < 0}>停止</button>
          </div>
          <div className="status">
            {speakingIdx >= 0
              ? `正在朗读 ${speakingIdx + 1} / ${sample ? Math.max(sample.posterLines.length, sample.thumbRows.length) : 0}`
              : '点击"朗读"按行读出通知内容'}
          </div>
        </div>
      </div>

      <div className="panel panel-result">
        <div className="panel-tag">② 阅读结果：这份通知哪里可能看不清</div>
        {sample ? (
          <>
            <div className={`sim-poster ${simClass}`} style={{ ["--fs" as any]: `${fs}px` }}>
              <div className="t">{sample.title}</div>
              {(sample.posterLines.length ? sample.posterLines : sample.thumbRows).map((l, i) => (
                <div key={i} className={`r ${l.isKey ? "key" : ""} ${speakingIdx === i ? "speaking" : ""}`}>
                  <b>{l.label}</b>{l.text}
                </div>
              ))}
            </div>
            <div className="disappear-list">
              <b>{rtype === "quick" ? "手机速览模式下容易漏掉的：" : rtype === "lowvision" ? "低视力模式下容易漏掉的：" : rtype === "load" ? "阅读障碍下容易漏掉的：" : "色觉差异下容易混淆的："}</b>
              <div style={{ marginTop: 4 }}>{goneItem}</div>
            </div>
          </>
        ) : (
          <div className="thumb" style={{ borderStyle: "dashed", color: "var(--muted)" }}>
            <div className="small" style={{ textAlign: "center", padding: "20px 0" }}>
              上传一张通知海报，AI 分析后这里会显示它在你选择的阅读条件下的样子。
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ==========================================================================
 * 代读者
 * ========================================================================== */

export function ProxyCard({
  sample,
  onAnalyzed,
}: {
  sample: SampleNotice | null;
  onAnalyzed?: (result: SampleNotice) => void;
}) {
  const [cardFs, setCardFs] = useState(15);
  const cardStyle = { ["--card-fs" as any]: `${cardFs}px` };
  const uploadRef = useRef<HTMLInputElement | null>(null);
  const { imgUrl, imgMeta, uploading, uploadError, handleUpload, clear } =
    useAnalyzeUpload((result) => onAnalyzed?.(result));

  return (
    <section className="screen active" data-pane="proxy" data-screen="x-card">
      <h2>代读说明卡</h2>
      <p className="lead">读给对方听之前，先核对下面的信息。</p>
      <label className="upload-zone">
        点击选择要代读的通知，或拍照
        <br />
        <span className="small">支持 JPG / PNG · 自动调用 AI 分析</span>
        <input ref={uploadRef} type="file" accept="image/*" onChange={handleUpload} />
      </label>
      {imgUrl ? (
        <div className="preview-box" style={{ padding: 8 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imgUrl} alt="你上传的通知" style={{ maxHeight: 120 }} />
          <div className="meta">{imgMeta}</div>
          {uploading ? (
            <div className="analyzing"><b>AI 分析中…</b></div>
          ) : uploadError ? (
            <div className="analyzing" style={{ color: "var(--accent)" }}><b>分析失败</b>：{uploadError}</div>
          ) : (
            <div className="analyzing" style={{ color: "var(--ok)" }}><b>分析完成</b>，下方已更新</div>
          )}
          <div className="row">
            <button type="button" className="btn-small" onClick={() => { clear(); if (uploadRef.current) uploadRef.current.value = ""; }}>清除</button>
          </div>
        </div>
      ) : null}
      <div className="size-ctrl">
        <div className="btns">
          <button type="button" className="btn-small" onClick={() => setCardFs(Math.max(13, cardFs - 1))}>A−</button>
          <button type="button" className="btn-small" onClick={() => setCardFs(Math.min(22, cardFs + 1))}>A+</button>
        </div>
        <span className="size-val">字号 {cardFs}</span>
      </div>
      {sample ? (
        <>
          <div className="script-card" style={cardStyle}>
            <h3>帮忙确认什么</h3>
            <ul>
              {sample.proxyConfirm.length ? sample.proxyConfirm.map((t, i) => <li key={i}>{t}</li>) : <li>AI 暂未识别出需要确认的信息</li>}
            </ul>
            <h3>怎么读给对方听</h3>
            <div className="say">{sample.proxySay || "AI 暂未生成朗读稿"}</div>
            <h3>需要回到原通知核对</h3>
            <ul>
              {sample.proxyCheck.length ? sample.proxyCheck.map((t, i) => <li key={i} className="check">{t}</li>) : <li>AI 暂未识别出需要核对的信息</li>}
            </ul>
          </div>
          <div className="plain-box">
            <label htmlFor="plain-text">纯文字版本（可直接复制）</label>
            <textarea id="plain-text" readOnly value={sample.proxyPlain || ""} placeholder="AI 正在整理纯文字版本..." />
          </div>
          <button type="button" className="btn-ghost" onClick={() => navigator.clipboard?.writeText(sample.proxyPlain)} disabled={!sample.proxyPlain}>
            复制纯文字版本
          </button>
        </>
      ) : (
        <div className="thumb" style={{ borderStyle: "dashed", color: "var(--muted)" }}>
          <div className="small" style={{ textAlign: "center", padding: "20px 0" }}>
            上传一张通知海报，AI 会帮你整理朗读要点和核对清单。
          </div>
        </div>
      )}
    </section>
  );
}
