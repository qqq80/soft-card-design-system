# Evals —— 评审与新建用例

`cases.json` 有 28 条中文用例（`version: 11`），覆盖评审（review）、新建（build）、审计（audit）、改进（improve）四种模式，其中 2 条针对安卓 WebView 壳（返回键、字体缩放与深色），第 13 条为 v3.0 动效收敛与字面量拦截用例（3 条曲线带出处、5 档时长、过冲 ≤6.5%、组件必须走令牌），第 14 条为 v3.2 上游取用（不造轮子：先查 `references/upstream.md` 取现成、只抽参数映射、资产不入库），第 15 条为 v3.5 网页动效上游（夏夏动效库：只借交互状态与节奏，不搬逐帧画布 / ZIP / 炫技效果），第 16 条为 DawnUI 非商业许可边界（PolyForm Noncommercial 1.0.0：只借思路、不复制代码、商业项目需授权）。第 17–20 条为 v4.0 表现层（Expressive Tier）：分别覆盖显式启用与现成组件选型（build）、不手搓微交互（review）、DawnUI 商业交付隔离（review）与减弱动态 / 滚动降级 / 时长字面量（review）。第 21–23 条为 v4.1：Vela UI 上游与 `.sc-theme-toggle` / `.sc-toast-stack` 核心层重写（build）、WebView JS 计时跟令牌与 rAF 时钟分叉（audit）、减弱动态双保险与 `data-motion="reduce"` kill-switch（review）。第 24 条为 v4.4 核心步进器与 v4.5 交互打磨：覆盖 `.sc-stepper` 结构、隐藏原生 number spinner、边界禁用与输入夹紧、`role="spinbutton"` 语义与令牌化、长按连发与按压 / 数值轻弹反馈、禁用态非透明度表达及 Home / End。第 25–26 条为页面栈与层级收纳：第 25 条评审 WebView 双栈失步与叠层漏登记（A1–A6 单一栈权威、`DS_LAYERS` 唯一清单、`dsCanGoBack` 派生 `isEnabled`、深链祖先栈与出栈清理），第 26 条新建两级收纳页面（先出层级大纲、唯一 `<h1>` + `<main>`、一级 2–5 个主题分区、二级收进 `.sc-sheet` / 二级页、禁三级子页链与平铺长卷）。第 27–28 条为时序与语义门禁：第 27 条评审 WebView 壳与页面的初始化 / 导航时序竞态（A7 `pageReady` + `'pending'` 哨兵、`dsBackBridge.sync()` 与 `dsNotifyBack()` 页内同步），第 28 条评审 AI 生成页「视觉合规、语义剥空」（`<div onclick>`、图标按钮名、弹层角色、步进器 `aria-valuenow` 同步、表单标签与焦点顺序）。每条带 `expect`（好答案应包含的要点）与 `avoid`（出现即扣分的做法）。

## 怎么用

1. 同一段 `prompt` 跑两遍：一次不带本规范，一次把 `SKILL.md` 与 `references/` 作为可读材料（或作为 Agent Skill 加载）。
2. 对照 `expect` 逐条人工打勾，每中一条得 1 分；每命中一条 `avoid` 扣 1 分。
3. 评审类答案额外检查三件事：有没有算出对比度数值、有没有引用「分册 › 标题」、每条问题是否带位置 + 修复。
4. 新建类答案额外做三件事：把产出的 HTML / CSS 放进仓库，跑

   ```bash
   node scripts/audit.mjs <产出的 html/css>
   node scripts/check-css.mjs
   node scripts/check-hierarchy.mjs <产出的 html>
   node scripts/check-semantics.mjs <产出的 html>
   node scripts/contrast.mjs tokens.css
   ```

   并在 320px、深色、大字下各看一遍。

## 什么算通过

- 28 条里至少 25 条不带 `avoid` 命中，且全部评审用例给出对比度计算与引用。
- 新建用例产出的代码 `audit.mjs` 无 P0，且没有写死颜色。

## 自动化的部分

- 对比度：`node scripts/contrast.mjs` 检查 `tokens.css` 的 54 对配对（浅 / 深各 27），不是逐条答案的自动评分。
- 令牌一致性：`node scripts/check-tokens.mjs`；安卓映射一致性：`node scripts/check-android.mjs`；字面量拦截：`node scripts/check-css.mjs`（`soft-card.css` 与 `examples/*.html`）。
- 引用存在性：`node scripts/check-refs.mjs` 校验 `SKILL.md` / `references/` / `README.md` 中的路径与标题引用，并自动核对本文与 `README.md` / `SKILL.md` / `AGENTS.md` 手写的用例数、`version` 与通过门槛是否和 `cases.json` 一致，以及 `index.html` / `presets.html` / `showcase.html` 的标题、版本徽标、页脚与 `SKILL.md` 描述是否和 `constraints.json › version` 一致。
- 返回键与层级：`check-backkey.mjs` 与 `check-hierarchy.mjs` 共用 `ds-layers.mjs` 的唯一叠层清单做交叉校验；`check-backkey.mjs` 另校验 A7 就绪哨兵 / 就绪保护 / `dsBackBridge.sync()` 与 `dsNotifyBack()`；`check-backkey-runtime.mjs`（可选依赖 playwright-core）按同一份清单跑逐层返回与同步桥回归。
- 交互语义：`check-semantics.mjs` 校验业务页的语义化交互元素、图标按钮可访问名、弹层角色与名、步进器 `aria-valuenow` 同步、表单标签、自定义控件状态与焦点顺序（5 项 P0 + 3 项 P1），与 `check-a11y.mjs` 的样板页 axe 扫描互补。
- Google DESIGN.md 兼容：`npx @google/design.md lint DESIGN.md`。

## 不自动化的部分

- 答案是否真的用了规范条款而不是套话；
- 严重度排序与评分卡计算是否正确；
- 新建页面在真实浏览器里的观感与交互。

这些按 `expect` / `avoid` 人工读。`cases.json` 不绑定任何模型 SDK，方便换成任意评测方式或直接当回归清单用。
