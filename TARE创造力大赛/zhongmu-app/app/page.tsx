"use client";

import { useState } from "react";
import type { SampleNotice } from "@/data/samples";
import { PhoneFrame } from "@/components/design/PhoneFrame";
import { Gate, ReaderGate, CbGate } from "@/components/design/GateScreens";
import {
  PublishingUpload,
  PublishingCheck,
  PublishingFix,
  ReaderView,
  ProxyCard,
} from "@/components/design/DesignScreens";

type Role = "publisher" | "reader" | "proxy";
type Screen = "p-upload" | "p-check" | "p-fix" | "r-view" | "x-card";
type RType = "lowvision" | "colorblind" | "load" | "quick";
type CBType = "deutan" | "protan" | "tritan";

export default function Page() {
  const [showGate, setShowGate] = useState(true);
  const [showReaderGate, setShowReaderGate] = useState(false);
  const [showCbGate, setShowCbGate] = useState(false);

  const [role, setRole] = useState<Role | null>(null);
  const [screen, setScreen] = useState<Screen>("p-upload");

  // 唯一数据源：用户上传 → AI 分析 → 存入这里
  // 没上传就是 null，所有组件自己显示"请上传"空壳
  const [customSample, setCustomSample] = useState<SampleNotice | null>(null);

  const [rtype, setRtype] = useState<RType>("lowvision");
  const [cbtype, setCbtype] = useState<CBType>("deutan");

  function pickRole(r: Role) {
    setRole(r);
    setShowGate(false);
    setCustomSample(null);
    if (r === "reader") {
      setShowReaderGate(true);
    } else {
      setScreen(r === "proxy" ? "x-card" : "p-upload");
    }
  }

  function pickRType(t: RType) {
    setRtype(t);
    if (t === "colorblind") {
      setShowReaderGate(false);
      setShowCbGate(true);
    } else {
      setShowReaderGate(false);
      setShowCbGate(false);
      setScreen("r-view");
    }
  }

  function pickCb(cb: CBType) {
    setCbtype(cb);
    setShowCbGate(false);
    setShowReaderGate(false);
    setScreen("r-view");
  }

  function reset() {
    setShowGate(true);
    setShowReaderGate(false);
    setShowCbGate(false);
    setRole(null);
    setCustomSample(null);
  }

  const navItems: { tab: Screen; label: string; forRole: Role }[] = [
    { tab: "p-upload", label: "上传", forRole: "publisher" },
    { tab: "p-check", label: "检查", forRole: "publisher" },
    { tab: "p-fix", label: "修改", forRole: "publisher" },
    { tab: "r-view", label: "阅读", forRole: "reader" },
    { tab: "x-card", label: "代读", forRole: "proxy" },
  ];
  const visibleNav = role ? navItems.filter((n) => n.forRole === role) : [];
  const inGateFlow = showGate || showReaderGate || showCbGate;

  return (
    <>
      {!inGateFlow ? (
        <div className="page-head">
          <h1>众目 · 公共通知无障碍透视</h1>
          <p>
            {customSample ? (
              <>
                <b>AI 分析完成</b>：{customSample.title}（{customSample.category}）
              </>
            ) : (
              role === "publisher"
                ? "上传一张海报，AI 自动识别版式问题"
                : role === "reader"
                  ? "上传一张海报，看它在你的阅读条件下什么样"
                  : role === "proxy"
                    ? "上传一张海报，AI 帮你整理朗读要点"
                    : "选身份开始"
            )}
          </p>
        </div>
      ) : null}

      <PhoneFrame>
        {!inGateFlow ? (
          <div className="app-bar">
            <div className="brand">
              众目<span>|</span>
            </div>
            <button type="button" className="badge" onClick={reset}>换身份</button>
          </div>
        ) : null}

        <div className="screens">
          <Gate show={showGate} onPick={pickRole} />
          <ReaderGate
            show={showReaderGate}
            onPick={pickRType}
            onBack={() => {
              setShowReaderGate(false);
              setShowGate(true);
              setRole(null);
            }}
          />
          <CbGate
            show={showCbGate}
            onPick={pickCb}
            onBack={() => {
              setShowCbGate(false);
              setShowReaderGate(true);
            }}
          />

          {role === "publisher" && !inGateFlow ? (
            <>
              {screen === "p-upload" && (
                <PublishingUpload
                  sample={customSample}
                  onShowCheck={() => setScreen("p-check")}
                  onAnalyzed={(result) => {
                    setCustomSample(result);
                    setScreen("p-check");
                  }}
                />
              )}
              {screen === "p-check" && customSample && (
                <PublishingCheck sample={customSample} onShowFix={() => setScreen("p-fix")} />
              )}
              {screen === "p-fix" && customSample && (
                <PublishingFix sample={customSample} />
              )}
            </>
          ) : null}

          {role === "reader" && !inGateFlow ? (
            <ReaderView
              sample={customSample}
              rtype={rtype}
              cbtype={cbtype}
              onChangeType={() => {
                setShowGate(false);
                setShowReaderGate(true);
                setShowCbGate(false);
              }}
              onAnalyzed={(result) => setCustomSample(result)}
            />
          ) : null}

          {role === "proxy" && !inGateFlow ? (
            <ProxyCard
              sample={customSample}
              onAnalyzed={(result) => setCustomSample(result)}
            />
          ) : null}
        </div>

        {!inGateFlow && visibleNav.length > 0 ? (
          <nav className="bottom-nav" aria-label="流程导航">
            {visibleNav.map((n) => (
              <button
                key={n.tab}
                type="button"
                className={screen === n.tab ? "active" : ""}
                onClick={() => setScreen(n.tab)}
              >
                {n.label}
              </button>
            ))}
          </nav>
        ) : null}
      </PhoneFrame>
    </>
  );
}
