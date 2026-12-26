# 柔和卡片 · 通用设计规范

本仓库是一套可被 AI 代理与人类共同使用的设计系统：说明页（`index.html`）+ 令牌（`tokens.css`）+ 组件（`soft-card.css`）+ 参考文档（`references/`）+ 校验脚本（`scripts/`）+ 用例（`evals/`）。

## 给 AI 代理

- 入口是 **`SKILL.md`**（带 `name` / `description` frontmatter，兼容 Agent Skill 目录约定）。按其中的「模式一览」路由到对应参考文件再动手。
- 评审 / 新建 / 审计 UI 之前先读 `SKILL.md`；一次最多加载 5 个参考文件（`references/tokens.md` 与 `references/accessibility.md` 必读）。
- 所有数值以 `tokens.css` 为准；对比度必须计算；不要发明令牌、圆角或曲线。

## 目录

| 路径 | 作用 |
|---|---|
| `SKILL.md` | Agent 入口：模式、参考索引、红线、命令 |
| `index.html` | 规范说明页（单文件、零依赖，10 章 + 第 11 章评审） |
| `tokens.css` | 唯一数值来源（浅 / 深 / 大字） |
| `soft-card.css` | 组件样式（`.sc` 作用域） |
| `examples/example.html` | 只引 `tokens.css` + `soft-card.css` 的样板页 |
| `references/` | 令牌、组件、布局、动效、无障碍、评审协议、新建步骤、代码审计、清单 |
| `scripts/` | `contrast.mjs`、`check-tokens.mjs`、`check-refs.mjs`、`audit.mjs` 与测试 |
| `evals/` | 10 条中文评审 / 新建用例 |

## 改动约定

改令牌或组件时按顺序做：

1. 改 `tokens.css`；
2. 同步 `index.html` 的内联 `:root` / `[data-theme="dark"]` / `html[data-bigfont]` 与 `#tokenCode`、`references/tokens.md` 的颜色表；
3. 跑：

   ```bash
   node scripts/contrast.mjs
   node scripts/check-tokens.mjs
   node scripts/check-refs.mjs
   node --test scripts/*.test.mjs
   ```

4. 涉及视觉改动时同步 `examples/example.html` 与 `soft-card.css`。

## 许可

[MIT + NO CLAUDE License (MITNC-1.0)](LICENSE)。使用、分发与衍生前请先读 `LICENSE`。
