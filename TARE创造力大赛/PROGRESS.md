# 「众目」项目进度台账

> 本文件用于**跨会话承接**——下次 AI 助手打开项目时，读 Agent.md 理解全貌，读本文件知道做到哪一步、接下来做什么、有哪些坑。
> 
> 生成时间：2026-12-02 | 比赛截止：2026-12-25（剩余 23 天）

---

## 一、项目定位（当前实际状态）

**名称**：众目 — 公共通知无障碍透视工具

**当前阶段**：真实 AI 前后端打通 → 答辩准备（进行中）

**架构决策**：
- ✅ Next.js 15 **混合模式**：Node.js Runtime（有 API Route）+ 设计稿原型
- ✅ 6 张示例通知手写在 `data/samples.ts`，上传图片被 AI 分析后覆盖
- ✅ 视觉 1:1 还原 OpenDesign 原型，CSS 类名和 DOM 结构对齐设计稿
- ✅ AI Provider：DeepSeek `deepseek-v4-pro`（多模态视觉），通过 SYSTEM_PROMPT + coerceToSampleNotice 桥接到 SampleNotice
- ⚠️ **next.config.mjs 的 `output: "export"` 当前注释掉**（API Route 和静态导出互斥），答辩时需要切回静态

**当前 `.env` 配置**：
```
AI_MODE=live
AI_BASE_URL=https://api.deepseek.com/v1
AI_API_KEY=sk-d29027dcb9564bbf8a36b86757dd79fe
AI_MODEL=deepseek-v4-pro
```

**部署**：
- 公网链接：https://37n9f6oy24bpzsmxwo4.traesite.cn （private，需改为 public 让评委访问）
- 离线包：`zhongmu-app/zhongmu-static-v1.zip`（276 KB，已生成）

---

## 二、已完成项（带可验证证据）

### Phase 0：项目初始化 ✅

| # | 任务 | 证据 | 耗时 |
|---|---|---|---|
| 0.1 | Next.js 15 项目初始化 | `zhongmu-app/package.json` scripts 完整 | 1 天 |
| 0.2 | Tailwind 扩展色板（blue/amber/violet/teal + soft） | `tailwind.config.ts` | 半天 |
| 0.3 | Agent.md 完整项目上下文 | `Agent.md` 12 章节 | 半天 |
| 0.4 | `.env` 默认 AI_MODE=mock + `.gitignore` 排除 | `zhongmu-app/.env` | 10 min |

### Phase 1：设计稿 UI 还原 ✅

| # | 任务 | 证据 | 耗时 |
|---|---|---|---|
| 1.1 | 完整设计稿 CSS 迁移（`.home-hero` / `.gate-btn` / `.thumb` / `.issue` / `.sim-poster` / `.script-card` / `.speak-bar` / `.reader-tools` / `.bottom-nav` 等 12 个组件类） | `app/globals.css` 800+ 行 | 1 天 |
| 1.2 | SVG colorblind filter defs 注入 PhoneFrame（`#cb-deutan` / `#cb-protan` / `#cb-tritan`） | `components/design/PhoneFrame.tsx` | 半天 |
| 1.3 | Gate 身份选择入口（Gate 组件） | `components/design/GateScreens.tsx` | 半天 |
| 1.4 | **9 个屏幕**全部 1:1 还原：Gate / SampleGate / ReaderGate / CbGate / p-upload / p-check / p-fix / r-view / x-card | `components/design/*.tsx` | 2 天 |
| 1.5 | **3 条 colorblind filter CSS 规则**（迁移时曾遗漏导致颜色不变） | `globals.css` 第 289-297 行 | 1 小时修复 |

### Phase 2：功能实现 ✅

| # | 任务 | 证据 | 耗时 |
|---|---|---|---|
| 2.1 | Gate → SampleGate → role → screen 完整切换状态机 | `app/page.tsx` useState 管理 | 半天 |
| 2.2 | **6 张原创虚构通知**（活动/报名/办事/校园服务/紧急提示/政策） | `data/samples.ts` 每张含 thumbRows / issues / fixedRows / posterLines / disappears / proxyConfirm / proxySay / proxyCheck / proxyPlain | 2 天 |
| 2.3 | 切换示例后所有屏幕内容同步更新 | Browser 回归测试 5/5 PASS | 1 小时验证 |
| 2.4 | **色觉差异 SVG filter 生效**（deutan/protan/tritan 三种） | CSS 规则 + PhoneFrame defs | 半天 |
| 2.5 | **语音朗读逐行高亮**（Web Speech API + 串行 Utterance） | `DesignScreens.tsx` ReaderView.speakAll() | 1 天 |
| 2.6 | 代读者字号 A± 调节（CSS var `--card-fs`） | ProxyCard `setCardFs(13-22)` | 1 小时 |
| 2.7 | 阅读者工具栏（更改/A−/A+/高对比/朗读/暂停/停止） | ReaderView.reader-tools + speak-bar | 半天 |

### Phase 3：工程质量 ✅

| # | 任务 | 证据 | 耗时 |
|---|---|---|---|
| 3.1 | typecheck **零错误** | 每次修改后 `npm run typecheck` 通过 | — |
| 3.2 | lint **零错误零警告** | 同上 | — |
| 3.3 | 44px 触摸目标（`.badge` / `.btn-small`） | globals.css min-height: 44px | 2 小时 |
| 3.4 | 窄视口自适应（360px iPhone SE 无水平滚动） | `.phone { max-width: calc(100vw - 16px) }` | 2 小时 |
| 3.5 | Safe-area 支持（刘海/底部横条） | `viewport-fit: "cover"` + `env(safe-area-inset-*)` | 1 小时 |
| 3.6 | bottom-nav flex 均匀分布（不再硬写 5 列） | `.bottom-nav button { flex: 1 1 0 }` | 1 小时 |
| 3.7 | 清理旧 AI 流程代码（24 个文件进回收站） | 回收站可恢复 | 1 小时 |
| 3.8 | 静态导出配置（`next.config.mjs output: "export"`） | `npm run build` → `out/index.html` ✅ | 半小时 |

### Phase 4：部署 + P0-A1 公网可见 ✅

| # | 任务 | 证据 | 耗时 |
|---|---|---|---|
| 4.1 | TRAE 平台 static-web 部署 | Site: `37n9f6oy24bpzsmxwo4` | 10 min |
| 4.2 | 公网链接生成 | https://37n9f6oy24bpzsmxwo4.traesite.cn | — |
| 4.3 | 离线演示包压缩（276 KB） | `zhongmu-static-v1.zip` | 5 min |
| 4.4 | Agent.md 更新为当前实际状态 | `Agent.md` 2026-12-02 版本 | 1 小时 |
| 4.5 | PROGRESS.md + BPMN.md 新建 | 进度台账 + 9 张 Mermaid 流程图 | 2 小时 |
| 4.6 | **Site 改为 public 可见** | `trae-deploy sites update-config` access_policy: 2 | 2 min |
| 4.7 | **真机走查 3 种尺寸** | 360/390/414 × 9 项 = **27/27 PASS**，零 FAIL | 1 小时 |

---

## 三、待办项（按优先级排序）

### Phase 5：真实 AI 前后端打通 ✅（2026-12-02）

| # | 任务 | 证据 | 耗时 |
|---|---|---|---|
| 5.1 | next.config.mjs 去掉 `output: "export"` + 注释说明冲突 | 接真实 AI 时 API Routes 和静态导出互斥 | 10 min |
| 5.2 | 新建 `app/api/analyze/route.ts` | POST /api/analyze → 图片 → SampleNotice JSON，支持 multipart + base64，mock/live 双模式 | 半天 |
| 5.3 | live provider：Chat Completions 多模态 + SYSTEM_PROMPT + coerceToSampleNotice | 30s 超时，10MB 图片限制，强制 json_object 格式 | 2 小时 |
| 5.4 | 前端桥接：PublishingUpload 上传 → 调 API → onAnalyzed 回调 | 成功自动跳检查屏，失败显示错误 + 提示用示例 | 1 小时 |
| 5.5 | page.tsx 加 customSample 状态 | `sample = customSample ?? getSample(sampleId)`，换示例/返回首页时清空 | 30 min |
| 5.6 | API Mock 验证通过 | `POST /api/analyze` → ok:true + 完整 SampleNotice 结构返回 | 5 min |
| 5.7 | 前后端 typecheck 零错误 | `tsc --noEmit` 通过 | — |

**⚠️ 重要**：接真实 AI 时必须 `next.config.mjs` 去掉 `output: "export"`。做静态导出部署时加回来，两套配置切换。

---

## 三、待办项（按优先级排序）

### P0：答辩前必须完成（12-15 前）

| # | 任务 | 状态 | 完成日期 | 证据 |
|---|---|---|---|---|
| A1 | **Site 改为 public 可见** | ✅ 完成 | 2026-12-02 | `trae-deploy sites update-config` → access_policy: 2，公网链接可访问 |
| A2 | **真机走查 3 种尺寸** | ✅ 完成 | 2026-12-02 | 360px/390px/414px × 9 项检查 = 27/27 PASS |
| A3 | **真实 AI 接入验证（可选）** | ✅ Mock 通 | 2026-12-02 | 需要用户填 AI_BASE_URL / AI_API_KEY / AI_MODEL 才能测 live |
| A4 | **录制完整演示视频** | ⏳ 待办 | 预估 12-10 | 建议路径：Gate → 发布者 → 上传真实海报 → 等 AI 分析 → 自动跳检查屏 → 查看问题卡 → 返回 → 阅读者绿色弱 → 朗读 → 代读者 |
| A5 | **写答辩 PPT** | ⏳ 待办 | 预估 12-12 | 15-20 页 |
| A6 | **docx/ 文档与当前项目状态对齐** | ⏳ 待办 | 预估 12-14 | 04技术设计文档.md 描述的旧架构已更新 |

### P1：加分项（12-20 前）

| # | 任务 | 预估耗时 | 备注 |
|---|---|---|---|
| B1 | 新增 3-4 张示例通知 | 半天 | 只改 `data/samples.ts` |
| B2 | 代读者新增"复制 markdown"按钮 | 1 小时 | |
| B3 | 阅读者新增"打印"按钮 | 2 小时 | `@media print` 覆盖 |
| B4 | 发一个 v1.0 发布 tag | 10 min | |

### P2：静态导出部署（答辩时备用）

接真实 AI 后，静态导出需要**临时切换配置**：
```powershell
# 1. 加回 output: "export" 到 next.config.mjs
# 2. npm run build → out/
# 3. Compress-Archive -Path "out\*" -DestinationPath zhongmu-static.zip
# 4. TRAE 部署（静态）
# 5. 演示完加回 API 配置
```

---

## 四、关键决策记录（为什么这么做）

| 日期 | 决策 | 原因 | 替代方案 & 拒绝理由 |
|---|---|---|---|
| 12-01 | 纯静态导出，清理 AI 后端 | 比赛只有 23 天，静态版零风险可离线演示 | 保留 API Routes + 同时部署 Node 和静态 → 两套部署流程太复杂 |
| 12-01 | 视觉 1:1 还原设计稿（CSS 类名对齐） | 设计稿是用户自己做的，评委一打开就能认出 | 重写组件 + 自造样式 → 偏离用户设计意图 |
| 12-02 | 6 张原创虚构通知全部手写 | 比赛现场不需要真 AI 返回，静态内容完全可控 | 接真实 AI → 可能返回不稳定结果，现场断网就崩 |
| 12-02 | SVG filter 而非 Canvas 模拟色觉差异 | 3 行 feColorMatrix 就够，性能好、可组合 | Canvas 重绘 → 需要 rasterize 整个 DOM，复杂且慢 |
| 12-02 | Utterance.onstart 驱动逐行高亮 | 单一推进源，不会乱序 | Timer 定时跳索引 → 和实际朗读速度对不上 |
| 12-02 | **DeepSeek 而非 OpenAI 官方** | 国内直连 OpenAI 403，Next.js 不继承系统代理 | 硅基流动/百炼 key 不匹配 → 401；最终选 DeepSeek `deepseek-v4-pro` |
| 12-02 | **新建 app/api/analyze/route.ts** | 旧 lib/ai 已清理进回收站，按需新建更干净 | 从回收站恢复 → 旧代码不兼容当前 SampleNotice 结构 |
| 12-02 | **前端桥接用 customSample 状态** | 上传 AI 成功后覆盖固定示例，换示例/返回首页自动清空 | 改 samples.ts 运行时替换 → 不够灵活 |

---

## 五、可恢复代码（回收站位置）

> 如果未来要接真实 AI，以下文件可从回收站恢复：

| 原路径 | 内容 | 恢复建议 |
|---|---|---|
| `components/flow/` | 7 个旧 AI 流程步骤组件 | 不恢复，直接用 `data/samples.ts` 新结构重写 |
| `components/lens/LensStep.tsx` | 旧 Lens 透视组件 | 不恢复 |
| `lib/ai/` | provider / live / mock / prompts | 恢复后需适配新 SampleNotice 结构 |
| `lib/schemas.ts` | Zod Schema | 恢复后需对齐 samples.ts 类型 |
| `app/api/analyze/route.ts` | AI 分析接口 | 恢复后需 next.config 去掉 output: export |
| `lib/workflow.ts` | 状态机 | 不恢复，静态项目不需要 |
| `lib/audit-store.ts` | Zustand store | 不恢复，用 React useState 就够 |

---

## 六、项目文件清单（实际存在于磁盘）

```
zhongmu-app/
├── app/
│   ├── layout.tsx               ✅ viewport-fit: cover + safe-area
│   ├── page.tsx                 ✅ Gate → SampleGate → role → screen
│   └── globals.css              ✅ 12 个组件类 + 3 条 colorblind 规则
├── components/design/
│   ├── PhoneFrame.tsx           ✅ 390×844 + SVG filter defs
│   ├── GateScreens.tsx          ✅ Gate / SampleGate / ReaderGate / CbGate
│   └── DesignScreens.tsx        ✅ PublishingUpload/Check/Fix / ReaderView / ProxyCard
├── data/
│   └── samples.ts               ✅ 6 张原创虚构通知（1200 行）
├── out/                         ✅ next export 静态产物
├── zhongmu-static-v1.zip        ✅ 离线演示包 276 KB
├── tailwind.config.ts           ✅ 扩展色板
├── next.config.mjs              ✅ output: export + trailingSlash
├── postcss.config.mjs           ✅
├── tsconfig.json                ✅ strict: true
├── .env                         ✅ 默认 AI_MODE=mock
├── .env.example                 ✅
├── .eslintrc.json               ✅
├── .gitignore                   ✅
├── package.json                 ✅
├── next-env.d.ts                ✅ Next.js 自动生成
├── tsconfig.tsbuildinfo         🔄 构建缓存（自动重建）
├── vitest.config.ts             ⚠️ 残留（tests 目录已删，可清理）
└── test-results/                ⚠️ Playwright 旧产物（可清理）
```

---

## 七、交接 Checklist（下次开发前必须读）

- [ ] Agent.md 完整项目上下文（技术栈、目录结构、部署信息）
- [ ] 本进度台账（已完成/待办/决策记录/可恢复代码）
- [ ] BPMN.md（流程/数据流向图）
- [ ] `next.config.mjs` 的 `output: "export"` —— 改之前想清楚会不会影响静态导出
- [ ] 6 张示例数据在 `data/samples.ts` —— 新增示例只改这个文件
- [ ] 设计稿源码路径：`C:\Users\Lenovo\AppData\Roaming\Open Design\namespaces\release-stable-win\data\projects\51e1b518-c616-4f9c-a326-a5306ea2d658`
- [ ] 公网 URL：https://37n9f6oy24bpzsmxwo4.traesite.cn （private，需要手动改 public）
- [ ] Site ID：`37n9f6oy24bpzsmxwo4`
- [ ] Deployment ID：`dep_6b0fcb3baa0593ed19f02a77`
- [ ] 比赛截止：2026-12-25，剩余 23 天
- [ ] **不要擅自恢复回收站里的旧代码**，如需接真实 AI 按"P2 可选"路线新建

---

## 八、风险 & 注意事项

| 风险 | 影响 | 应对 |
|---|---|---|
| 公网链接 private，评委打不开 | 无法在线演示 | 5 分钟改 access-policy 为 public |
| 静态导出和 API Routes 互斥 | 接真实 AI 时冲突 | 两套 next.config 或开发/部署切换 |
| AI 后端在回收站但 Agent.md 里仍有描述 | 下次 AI 助手可能误恢复 | Agent.md 已更新，本台账明确标注 |
| docx/ 技术文档仍描述 AI 架构 | 和当前代码不一致 | 答辩时口头说明"当前是静态原型，后续接真实 AI" |
| 朗读功能部分浏览器不支持 SpeechSynthesis | Safari iOS 支持但声音不同 | Chrome/Edge/Firefox 正常，iOS 需测试 |
