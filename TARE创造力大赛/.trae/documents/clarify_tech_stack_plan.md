# 澄清技术栈（分前端/后端）Implementation Plan

## Repository Research

### 现状

设计文档（`docx/03开发实施方案.md` + `docx/04技术设计文档.md`）里的技术选型其实已经明确：

| 维度 | 选型 |
|---|---|
| 整体架构 | 单体 Next.js 全栈应用 |
| 前端 | Next.js 15 App Router + React 19 + TypeScript |
| 后端 | Next.js API Routes（Node.js 20 Runtime），AI Provider 代理多模态调用 |
| 状态管理 | Zustand（前端会话） |
| 数据校验 | Zod（前后端共用） |
| 样式 | Tailwind CSS 3 |
| AI | OpenAI 兼容多模态接口（环境变量切换 mock / live） |
| 测试 | Vitest + Testing Library（单元）、Playwright + axe-core（E2E + 无障碍） |
| 数据库 | 无（图片仅内存，不持久化） |

代码也已按此初始化——`zhongmu-app/package.json`、`tsconfig.json`、`tailwind.config.ts`、`app/api/analyze/route.ts`、`lib/ai/live-provider.ts` 等全部就位。

### 问题

`Agent.md` 里的技术栈表格是扁平的：

```
| 框架 | Next.js 15 App Router (React 19) |
| 语言 | TypeScript 严格模式 |
...
```

没有明确区分「前端」和「后端」各自用什么，读起来容易感觉"好像没定"。

### 设计文档已确认的边界

- Next.js 是前后端一体的全栈框架，前端 React 组件 + 后端 API Routes 共存在一个项目里
- 后端只代理 AI 调用，不建数据库
- Node.js 20 Runtime，不部署到 Edge Runtime

## Files and Modules

- `Agent.md`：重写「技术栈」章节，从扁平表格改为前端/后端分栏

## Implementation Steps

1. 读取当前 `Agent.md`，定位技术栈表格的精确起止内容
2. 将扁平表格替换为三个部分：
   - **整体架构**：明确说明 Next.js 前后端一体的定位
   - **前端技术栈**：列出框架、语言、样式、状态、UI 组件、AI 客户端、测试
   - **后端技术栈**：列出运行时、API 层、AI Provider、校验、中间件、数据存储
3. 确认所有选型与 `package.json` 和设计文档一致，无遗漏无矛盾

## Dependencies and Considerations

- 这是纯文档修改，不涉及代码变更
- 选型以 `docx/03开发实施方案.md` 第 7–16 行和 `docx/04技术设计文档.md` 第 640–644 行为准
- 同时参考 `zhongmu-app/package.json` 的实际依赖版本

## Validation

- 修改后读一遍 `Agent.md`，确认前端和后端技术栈各自清晰
- 对照 `package.json` 检查每条选型是否真实存在
- 确认 Next.js 前后端一体的架构说明清晰，不会让后续 AI 助手误以为需要分别搭两套项目

## Risks

- **无实质风险**：纯文档改动，不影响任何代码行为
