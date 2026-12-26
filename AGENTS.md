# 柔和卡片 · 通用设计规范

本仓库是一套可被 AI 代理与人类共同使用的设计系统：说明页（`index.html`）+ 令牌（`tokens.css`）+ 组件（`soft-card.css`）+ 安卓映射（`android/DSTheme.kt`）+ 参考文档（`references/`）+ 校验脚本（`scripts/`）+ 用例（`evals/`）+ Google DESIGN.md 兼容入口（`DESIGN.md`）。覆盖网页与安卓（WebView 壳 / Compose）。

## 给 AI 代理

- 入口是 **`SKILL.md`**（带 `name` / `description` frontmatter，兼容 Agent Skill 目录约定）。按其中的「模式一览」路由到对应参考文件再动手。
- 评审 / 新建 / 审计 UI 之前先读 `SKILL.md`；一次最多加载 5 个参考文件（`references/tokens.md` 与 `references/accessibility.md` 必读）。
- 所有数值以 `tokens.css` 为准；对比度必须计算；不要发明令牌、圆角或曲线。
- 安卓任务先读 `references/platforms.md` 与 `references/android.md`；改令牌后同步 `android/DSTheme.kt` 并跑 `node scripts/check-android.mjs`。
- 缺现成模式先取上游：新风格 / 动效 / 流程 / 设计 Skill 先按 `references/upstream.md` 去 Stringers 取现成，只抽参数与结构并映射到 `--ui-*`；上游资产不入库。

## 目录

| 路径 | 作用 |
|---|---|
| `SKILL.md` | Agent 入口：模式、参考索引、红线、命令 |
| `DESIGN.md` | Google DESIGN.md（alpha）兼容入口：YAML 令牌 + 固定章节，可 lint / export |
| `index.html` | 规范说明页（单文件、零依赖，12 章，含第 12 章「网页与安卓」） |
| `tokens.css` | 唯一数值来源（浅 / 深 / 大字，74 条 `--ui-*`，含遮罩、3 条曲线、5 档时长、层级） |
| `soft-card.css` | 组件样式（`.sc` 作用域），曲线与时长走令牌 |
| `android/DSTheme.kt` | 安卓令牌映射（Compose）：颜色 / 间距 / 圆角 / 字号 / 动效 |
| `examples/example.html` | 只引 `tokens.css` + `soft-card.css` 的样板页 |
| `references/` | 令牌、组件、布局、动效、无障碍、平台差异（`platforms.md`）、安卓（`android.md`）、提示词（`prompts.md`）、评审协议、新建步骤、代码审计、清单、上游取用（`upstream.md`） |
| `scripts/` | `contrast.mjs`、`check-tokens.mjs`、`check-android.mjs`、`check-css.mjs`、`check-refs.mjs`、`audit.mjs` 与测试 |
| `evals/` | 14 条中文评审 / 新建 / 安卓 / 动效收敛 / 上游取用用例 |

## 改动约定

改令牌或组件时按顺序做：

1. 改 `tokens.css`；
2. 同步 `index.html` 的内联 `:root` / `[data-theme="dark"]` / `html[data-bigfont]` 与 `#tokenCode`、`references/tokens.md` 的颜色 / 动效 / 层级表、`android/DSTheme.kt`（色值、间距、圆角、字号、时长与曲线）；
3. 跑：

   ```bash
   node scripts/contrast.mjs
   node scripts/check-tokens.mjs
   node scripts/check-android.mjs
   node scripts/check-css.mjs
   node scripts/check-refs.mjs
   node --test scripts/*.test.mjs
   ```

4. 涉及视觉改动时同步 `examples/example.html` 与 `soft-card.css`，并跑 `node scripts/check-css.mjs`（不得写死圆角 / 字号 / 间距 / 颜色 / 时长 / 曲线 / `z-index`）；改了 `DESIGN.md` 再跑 `npx @google/design.md lint DESIGN.md`；新增用例写进 `evals/cases.json`。新增组件 / 动效前先查 `references/upstream.md` 与现有组件，不造轮子；从上游取用只把提炼后的规则写进本仓库，不复制上游文件。

## 许可

[MIT + NO CLAUDE License (MITNC-1.0)](LICENSE)。使用、分发与衍生前请先读 `LICENSE`。
