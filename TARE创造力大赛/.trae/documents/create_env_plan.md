# 创建 .env 文件 Implementation Plan

## Repository Research

### 现状

| 项目 | 状态 |
|---|---|
| `zhongmu-app/.env.example` | ✅ 已存在，内容完整（4 个变量） |
| `zhongmu-app/.gitignore` | ✅ 已正确排除 `.env` 和 `.env.local` |
| `zhongmu-app/.env` | ❌ 不存在 —— 用户要求创建 |
| 代码对 env 的依赖 | `lib/ai/live-provider.ts` 通过 `process.env` 读取，`AI_MODE=mock` 为默认，live 三变量留空时自动跳过真实调用 |

`.env.example` 内容：
```
AI_MODE=mock
AI_BASE_URL=
AI_API_KEY=
AI_MODEL=
```

### 用户输入

用户写的是 `.evn`，应为笔误，实际文件名是 Next.js 标准的 `.env`。

## Files and Modules

- `zhongmu-app/.env`（新建）：与 `.env.example` 内容相同，默认 `AI_MODE=mock`，live 三变量留空

## Implementation Steps

1. 在 `zhongmu-app/` 目录下创建 `.env` 文件
2. 内容直接复制 `.env.example`：默认 mock 模式，live 三变量（AI_BASE_URL、AI_API_KEY、AI_MODEL）留空等用户填入

## Dependencies and Considerations

- Next.js 会自动加载项目根目录下的 `.env`（优先级：`.env.local` > `.env`）
- 默认 mock 模式，即使没有任何 key 也能跑完整示例流程，适合比赛现场演示
- `.gitignore` 已排除 `.env`，不会被误提交
- 三个 live 变量**没有** `NEXT_PUBLIC_` 前缀，确保只在服务端可读

## Validation

- 创建后确认文件存在于 `zhongmu-app/.env`
- 快速 `npm run dev` 确认 Next.js 能正常启动（mock 模式应能进入首页）

## Risks

- **无实质风险**：纯配置文件，gitignore 已覆盖。误提交风险已被 `.gitignore` 排除
