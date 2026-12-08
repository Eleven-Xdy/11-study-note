# 「众目」BPMN 流程图

> 本文件用 Mermaid + BPMN-like 语法描述项目当前实现的流程，用于项目进度台账配套说明。
> 在 GitHub、Notion、Obsidian 等支持 Mermaid 的编辑器中可直接渲染。

---

## 1. 顶层流程：Gate 驱动

```mermaid
flowchart TD
    Start((开始)) --> Gate{身份选择}
    Gate --> Pub[发布者]
    Gate --> Read[阅读者]
    Gate --> Proxy[代读者]

    Pub --> SampleGate
    Read --> SampleGate
    Proxy --> SampleGate

    SampleGate{示例通知选择} --> PubFlow[发布者流程]
    SampleGate --> ReadFlow[阅读者流程]
    SampleGate --> ProxyFlow[代读者流程]

    PubFlow --> Reset[[返回首页]]
    ReadFlow --> Reset
    ProxyFlow --> Reset
    Reset --> Gate
```

---

## 2. 发布者流程（p-upload → p-check → p-fix）

```mermaid
flowchart TD
    subgraph PUB["发布者流程"]
        direction LR
        P1[p-upload<br/>上传你的通知]
        P1 -->|点击「查看示例检查结果」| P2[p-check<br/>发布前检查]
        P2 -->|点击「查看修改后的版本」| P3[p-fix<br/>修改后的版本]

        P1_UI["UI 组件：<br/>PublishingUpload<br/>📁 input type=file<br/>🖼️ blob URL 预览<br/>📋 sample.thumbRows 示例"]
        P2_UI["UI 组件：<br/>PublishingCheck<br/>📋 .thumb 海报预览<br/>⚠️ .issue 问题卡片<br/>🔴 .issue.critical 严重"]
        P3_UI["UI 组件：<br/>PublishingFix<br/>✅ .thumb 修改后版本<br/>🟢 已解决卡片"]
    end

    P1 --- P1_UI
    P2 --- P2_UI
    P3 --- P3_UI

    subgraph DATA["数据驱动"]
        direction TB
        S["sample.thumbRows<br/>sample.issues<br/>sample.fixedRows"]
    end

    S -.-> P1
    S -.-> P2
    S -.-> P3

    style PUB fill:#e8f4fd,stroke:#2563eb
    style DATA fill:#fef9c3,stroke:#ca8a04
```

---

## 3. 阅读者流程（Gate → ReaderGate → r-view）

```mermaid
flowchart TD
    subgraph READ["阅读者流程"]
        direction TB
        R0[ReaderGate<br/>你的阅读情况是？]
        R0 --> RLow[低视力]
        R0 --> RCb[色觉差异]
        R0 --> RLoad[阅读障碍]
        R0 --> RQuick[手机快速浏览]

        RCb --> CB[CbGate<br/>是哪一种？]
        CB --> CBD[绿色弱 deutan]
        CB --> CBP[红色弱 protan]
        CB --> CBT[蓝黄色弱 tritan]

        RLow --> RView[r-view<br/>阅读者预览]
        CBD --> RView
        CBP --> RView
        CBT --> RView
        RLoad --> RView
        RQuick --> RView
    end

    subgraph VIEW["r-view 内部组件"]
        direction TB
        VO["① 操作区<br/>📁 文件上传<br/>🔄 更改类型<br/>🔤 A− / A+ 字号<br/>⚫ 高对比切换<br/>🔊 朗读/暂停/停止"]
        VR["② 阅读结果<br/>🖼️ .sim-poster 模拟海报<br/>   支持 SVG colorblind filter<br/>   朗读时当前行 .speaking 高亮<br/>📋 .disappear-list 容易漏掉的内容"]
    end

    RView --> VO
    RView --> VR

    subgraph SVG_FILTER["SVG Filter Defs（PhoneFrame 注入）"]
        F1["#cb-deutan<br/>feColorMatrix 绿色弱"]
        F2["#cb-protan<br/>feColorMatrix 红色弱"]
        F3["#cb-tritan<br/>feColorMatrix 蓝黄色弱"]
    end

    SVG_FILTER -.->|"filter: url(#cb-xxx)"| VR

    subgraph WEB_SPEECH["Web Speech API"]
        WS["SpeechSynthesis.speak<br/>每行一个 Utterance<br/>串行推进<br/>Utterance.onstart → setCurrentLineIdx"]
    end

    WEB_SPEECH -.->|"朗读 + 逐行高亮"| VO

    style READ fill:#fef3c7,stroke:#d97706
    style VIEW fill:#e0e7ff,stroke:#6366f1
    style SVG_FILTER fill:#fce7f3,stroke:#db2777
    style WEB_SPEECH fill:#d1fae5,stroke:#059669
```

---

## 4. 代读者流程（x-card）

```mermaid
flowchart TD
    subgraph PROXY["代读者流程"]
        direction TB
        X[x-card<br/>代读说明卡]
    end

    subgraph XCARD["x-card 内部组件"]
        direction TB
        X1["📁 文件上传"]
        X2["🔤 字号 A− / A+<br/>当前值显示"]
        X3["📋 .script-card<br/>帮忙确认什么<br/>↳ sample.proxyConfirm[]<br/>怎么读给对方听<br/>↳ sample.proxySay<br/>需要回到原通知核对<br/>↳ sample.proxyCheck[]"]
        X4["📝 .plain-box<br/>纯文字版本 textarea<br/>↳ sample.proxyPlain"]
        X5["📋 复制纯文字按钮"]
    end

    PROXY --> XCARD

    subgraph DATA["数据驱动"]
        direction TB
        SP["sample.proxyConfirm<br/>sample.proxySay<br/>sample.proxyCheck<br/>sample.proxyPlain"]
    end

    DATA -.-> X3
    DATA -.-> X4

    style PROXY fill:#ede9fe,stroke:#7c3aed
    style XCARD fill:#f3e8ff,stroke:#9333ea
    style DATA fill:#fef9c3,stroke:#ca8a04
```

---

## 5. 屏幕状态机（app/page.tsx 实现）

```mermaid
stateDiagram-v2
    [*] --> Gate: 首次加载
    Gate --> SampleGate: pickRole()
    SampleGate --> ReaderGate: role=reader
    SampleGate --> RoleScreen: role=proxy|publisher
    ReaderGate --> CbGate: rtype=colorblind
    ReaderGate --> RoleScreen: rtype≠colorblind
    CbGate --> RoleScreen
    RoleScreen --> SampleGate: app-bar "换示例"
    RoleScreen --> Gate: app-bar "返回首页"
    RoleScreen --> RoleScreen: bottom-nav tab 切换（仅 publisher 有 3 tab）

    state RoleScreen {
        [*] --> PublishingUpload: publisher
        PublishingUpload --> PublishingCheck: "查看检查"
        PublishingCheck --> PublishingFix: "查看修改后版本"

        [*] --> ReaderView: reader
        [*] --> ProxyCard: proxy
    }
```

---

## 6. 数据流向图

```mermaid
flowchart LR
    subgraph DATA_SOURCE["数据源"]
        S["data/samples.ts<br/>6 张原创虚构通知"]
    end

    subgraph COMPONENTS["React 组件层"]
        subgraph DESIGN["components/design/"]
            PF["PhoneFrame.tsx<br/>SVG filter defs"]
            GS["GateScreens.tsx<br/>4 个 Gate"]
            DS["DesignScreens.tsx<br/>5 个 role screen"]
        end
    end

    subgraph PAGE["app/page.tsx"]
        PTX["Page 组件<br/>useState 管理<br/>role / screen / sampleId / rtype / cbtype"]
    end

    DATA_SOURCE -->|"ALL_SAMPLES[]<br/>getSample(id)"| PAGE
    PAGE -->|"sample prop"| GS
    PAGE -->|"sample + rtype + cbtype"| DS
    PF -->|"SVG defs<br/>#cb-deutan / #cb-protan / #cb-tritan"| DS
    DS -->|"window.speechSynthesis<br/>朗读控制"| BROWSER["浏览器 Web Speech API"]

    style DATA_SOURCE fill:#fef9c3,stroke:#ca8a04
    style COMPONENTS fill:#e8f4fd,stroke:#2563eb
    style PAGE fill:#e0e7ff,stroke:#6366f1
```

---

## 7. 静态导出 & 部署流程

```mermaid
flowchart LR
    A["npm run build<br/>next build + static export"] --> B{"next.config.mjs<br/>output: export<br/>trailingSlash: true"}
    B --> C["out/ 目录<br/>index.html + _next/ + 404.html"]
    C --> D{"两种部署方式"}
    D --> E["TRAE 公网部署<br/>trae-deploy sites create<br/>deployments create<br/>wait 完成"]
    D --> F["离线演示包<br/>Compress-Archive<br/>→ zhongmu-static.zip"]
    E --> G["https://37n9f6oy24bpzsmxwo4.traesite.cn"]
    F --> H["双击 index.html<br/>或任意静态服务器托管"]

    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#fef3c7,stroke:#d97706
    style C fill:#d1fae5,stroke:#059669
    style D fill:#e0e7ff,stroke:#6366f1
    style E fill:#ede9fe,stroke:#7c3aed
    style F fill:#fef3c7,stroke:#d97706
    style G fill:#d1fae5,stroke:#059669
    style H fill:#fef3c7,stroke:#d97706
```

---

## 8. 关键 SVG Filter 矩阵（PhoneFrame 注入）

| Filter ID | feColorMatrix 值 | 模拟类型 |
|---|---|---|
| `#cb-deutan` | `0.8 0.2 0 0 0` / `0.2 0.8 0 0 0` / `0 0 1 0 0` | 绿色弱（红绿色混淆） |
| `#cb-protan` | `0.5 0.5 0 0 0` / `0.5 0.5 0 0 0` / `0 0 1 0 0` | 红色弱（红变暗混黑绿） |
| `#cb-tritan` | `1 0 0 0 0` / `0 1 0 0 0` / `0.3 0.7 0 0 0` | 蓝黄色弱（蓝绿混淆） |

CSS 关联规则（globals.css）：
```css
.sim-poster.cb-deutan { filter: url(#cb-deutan); }
.sim-poster.cb-protan { filter: url(#cb-protan); }
.sim-poster.cb-tritan { filter: url(#cb-tritan); }
```

---

## 9. 技术架构总览

| 层 | 实现 | 文件 |
|---|---|---|
| **入口** | Next.js App Router | `app/page.tsx` |
| **布局** | viewport-fit + safe-area | `app/layout.tsx` |
| **CSS** | Tailwind + 设计稿原生 CSS | `app/globals.css` |
| **手机框** | 390×844 + SVG filter defs | `components/design/PhoneFrame.tsx` |
| **Gate 层** | 4 层 Gate（身份 / 示例 / 阅读类型 / 色觉类型） | `components/design/GateScreens.tsx` |
| **Role Screen** | 5 个屏幕（p-upload / p-check / p-fix / r-view / x-card） | `components/design/DesignScreens.tsx` |
| **数据源** | 6 张原创虚构通知 | `data/samples.ts` |
| **配置** | `output: export` 静态导出 | `next.config.mjs` |
| **部署** | TRAE 平台 static-web | Site: `37n9f6oy24bpzsmxwo4` |
| **离线** | zip 压缩 out/ | `zhongmu-static-v1.zip` |
