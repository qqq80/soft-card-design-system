# 柔和卡片 · 通用设计规范

本仓库是一套可被 AI 代理与人类共同使用的设计系统：说明页（`index.html`）+ 令牌（`tokens.css`）+ 组件（`soft-card.css`）+ 安卓映射（`android/DSTheme.kt`）+ 参考文档（`references/`）+ 校验脚本（`scripts/`）+ 用例（`evals/`）+ Google DESIGN.md 兼容入口（`DESIGN.md`）。覆盖网页与安卓（WebView 壳 / Compose）。

## 给 AI 代理

- 入口是 **`SKILL.md`**（带 `name` / `description` frontmatter，兼容 Agent Skill 目录约定）。按其中的「模式一览」路由到对应参考文件再动手。
- 评审 / 新建 / 审计 UI 之前先读 `SKILL.md`；一次最多加载 5 个参考文件（`references/tokens.md` 与 `references/accessibility.md` 必读）。
- 所有数值以 `tokens.css` 为准、门槛以 `constraints.json` 为准；对比度必须计算；不要发明令牌、圆角或曲线。踩过的坑见 `references/pitfalls.md`，新踩的雷当轮补进去并尽量升级成门禁。
- 安卓任务先读 `references/platforms.md` 与 `references/android.md`；改令牌后同步 `android/DSTheme.kt` 并跑 `node scripts/check-android.mjs`。
- 安卓 WebView 壳任务（出包 / 改版页面）先读 `references/android.md › 返回键约定`：前端 `window.DS_LAYERS` + `data-ds-layer` 是返回顺序唯一真相，壳只注册一个 `OnBackPressedCallback` 并由 `window.dsCanGoBack()` 派生 `isEnabled`，回调仅调用 `window.dsBack()`（只有 `"true"` 才消费，未就绪返回 `'pending'` 不退出），按叠层逐级返回（灯箱 → 弹层/确认框 → 全屏展开层 → 子页 → 非首页页签），一级首页才返回 `false`；每次叠层 / 换页变化调 `window.dsNotifyBack()` 经 `dsBackBridge.sync()` 同步拦截态；改版重写页面不得删改入口或漏登记新浮层。出包前跑 `node scripts/check-backkey.mjs <页面.html> --shell <壳源码>`、`node scripts/check-hierarchy.mjs <页面.html>`、`node scripts/check-semantics.mjs <页面.html>` 与 `node scripts/check-backkey-runtime.mjs <页面.html>`（逐层返回与同步桥）均 0 条 P0。
- 新建 / 评审页面先读 `DESIGN.md › 两级收纳与语义骨架`：生成前先出 3–6 行层级大纲，最多两级（一级 2–5 个主题分区、二级收进 `.sc-sheet` / 二级页），唯一活跃 `<h1>` + `<main>` 不跳级，一屏一个 `.sc-btn-primary`，视觉与交互语义同时生成（原生 `<button>` / `<a href>`、图标按钮与弹层可访问名、表单标签、步进器 `aria-valuenow` 同步）；交付前跑 `node scripts/check-hierarchy.mjs <页面.html>` 与 `node scripts/check-semantics.mjs <页面.html>`。
- 缺现成模式先取上游：新风格 / 动效 / 流程 / 设计 Skill 先按 `references/upstream.md` 取现成——移动端原生 / 风格 / 流程 / Skill 查 Stringers，网页动效与交互细节查夏夏动效库，可商用网页组件结构与工程门禁查 Vela UI（均 MIT），网页成品微交互查 DawnUI（PolyForm 非商业，只借思路）；只抽参数与结构并映射到 `--ui-*`，不搬上游色板与源码；核心层不 vendor 上游源码 / ZIP / 素材，不搬逐帧画布，商业项目不取用 DawnUI 实现；唯一例外是表现层 `expressive/vendor/` 的白名单现成组件（DawnUI 8 个隔离非商业、夏夏 2 个 MIT，保留许可）。

## 目录

| 路径 | 作用 |
|---|---|
| `SKILL.md` | Agent 入口：模式、参考索引、红线、命令 |
| `DESIGN.md` | Google DESIGN.md（alpha）兼容入口：YAML 令牌 + 固定章节，可 lint / export |
| `DESIGN-EXPRESSIVE.md` | 表现层子规范（Google DESIGN.md 兼容）：显式开启的炫酷层、`--ex-*` 令牌、现成组件清单、许可边界 |
| `index.html` | 核心规范说明页（单文件、零依赖，13 章，含第 12 章「网页与安卓」与第 13 章「表现层」） |
| `showcase.html` | 表现层实机展台（零外链）：首屏 1 个 + 展台 9 个共 10 个上游现成组件 iframe（DawnUI 8 + 夏夏 2）+ 规则 + 配方 |
| `tokens.css` | 核心唯一数值来源（浅 / 深 / 大字，74 条 `--ui-*`，含遮罩、3 条曲线、5 档时长、层级） |
| `soft-card.css` | 核心组件样式（`.sc` 作用域，含按钮 / 输入 / 步进器等），曲线与时长走令牌 |
| `expressive-tokens.css` | 表现层令牌（`--ex-*`，仅 `[data-surface="expressive"]` 生效，不覆盖 `--ui-*`） |
| `expressive.css` | 表现层舞台与版式（`.sx-*`），按钮 / 卡片继续复用 `.sc-*` |
| `expressive/vendor/` | 表现层现成组件：DawnUI 8 个（PolyForm 非商业，隔离）、夏夏 2 个（MIT）；保留许可 |
| `THIRD-PARTY-NOTICES.md` | 第三方组件与许可告知 |
| `android/DSTheme.kt` | 安卓核心令牌映射（Compose）：颜色 / 间距 / 圆角 / 字号 / 动效 |
| `android/DSExpress.kt` | 表现层安卓映射：`DSExpressMotion` + `DSExpressSpring`（Stringers 弹簧参数） |
| `examples/example.html` | 只引 `tokens.css` + `soft-card.css` 的核心样板页 |
| `constraints.json` | 可校验质量门槛（对比度 / 字号 / 触控 / 圆角 / 时长 / 图标占比）；门槛数值只改这里，并跑 `check-constraints.mjs` |
| `references/` | 令牌、组件、布局、动效、无障碍、平台差异（`platforms.md`）、安卓（`android.md`）、表现层（`expressive.md`）、提示词（`prompts.md`）、评审协议、新建步骤、代码审计、清单、上游取用（`upstream.md`）、踩坑录（`pitfalls.md`）、Vela UI 接入映射（`vela-ui-mapping.md`） |
| `scripts/` | `contrast.mjs`、`suggest-contrast.mjs`、`check-tokens.mjs`、`check-android.mjs`、`check-css.mjs`、`check-presets.mjs`、`check-constraints.mjs`、`check-expressive.mjs`、`check-refs.mjs`、`check-release.mjs`（发版预检）、`check-backkey.mjs`（安卓 WebView 壳返回键契约）、`ds-layers.mjs`（叠层清单唯一数据源）、`check-hierarchy.mjs`（两级收纳与语义骨架）、`check-semantics.mjs`（业务页交互语义门禁）、`check-backkey-runtime.mjs`（逐层返回与同步桥回归，可选依赖）、`audit.mjs`（含 `--baseline`）、`extract-design.mjs`、`apply-preset.mjs`、`install-skill.mjs`（本机 Skill 同步）、`check-a11y.mjs`（可选依赖，axe 扫描）、`check-layout.mjs`（可选依赖，布局回归）与测试 |
| `evals/` | 28 条中文评审 / 新建 / 安卓 / 动效收敛 / 上游取用 / 表现层 / 步进器 / 返回栈 / 层级收纳 / 时序竞态 / 交互语义用例 |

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
   node scripts/check-presets.mjs
   node scripts/check-expressive.mjs
   node scripts/check-constraints.mjs
   node scripts/check-refs.mjs
   node scripts/check-release.mjs
   node scripts/check-hierarchy.mjs examples/example.html
   node scripts/check-semantics.mjs examples/example.html
   node --test scripts/*.test.mjs
   npx @google/design.md lint DESIGN.md
   npx @google/design.md lint DESIGN-EXPRESSIVE.md
   ```

4. 涉及视觉改动时同步 `examples/example.html` 与 `soft-card.css`，并跑 `node scripts/check-css.mjs`（不得写死圆角 / 字号 / 间距 / 颜色 / 时长 / 曲线 / `z-index`）；改了 `DESIGN.md` 再跑 `npx @google/design.md lint DESIGN.md`；新增用例写进 `evals/cases.json`。新增组件 / 动效前先查 `references/upstream.md` 与现有组件，不造轮子；核心层从上游取用只把提炼后的规则写进本仓库，不复制上游文件。
5. **表现层改动**：核心 `tokens.css` / `soft-card.css` 保持零 `--ex-*` 引用；改表现层只动 `expressive-tokens.css` / `expressive.css` / `expressive/vendor/` / `showcase.html` / `DESIGN-EXPRESSIVE.md` / `references/expressive.md` / `android/DSExpress.kt` / `THIRD-PARTY-NOTICES.md`，并同步 `README` / `SKILL` / `index` 入口；不手搓微交互，优先取 `expressive/vendor/` 或上游现成组件；新增上游组件必须保留许可与 `Required Notice`、更新告知文件。跑 `node scripts/check-expressive.mjs`、`node --test scripts/*.test.mjs`、`npx @google/design.md lint DESIGN-EXPRESSIVE.md`。

## 分支与发布

`main` 是发布线（GitHub Pages 从 `main` 构建），分支是工作区。**不频繁发版**：日常改动都在分支上提交与推送，攒够一版再合入 `main`。

1. **开分支**：从最新 `main` 切出，一版一条（如 `feat/v3.4`）。切之前同步本地 `main`：不在 `main` 分支时跑 `git fetch origin main:main`，再 `git switch -c feat/v3.4`。
2. **开发中**：在分支上随时 commit / push（`git push -u origin feat/v3.4`）。推分支**不会**更新线上页面，可放心把分支推送当远端备份，也可在分支上强推整理提交；CI 会为该次提交生成 `preview-<run_id>` artifact，下载解压即可直接体验分支页面。
3. **准备发版**：先跑完「改动约定」里的全部校验（`contrast` / `check-tokens` / `check-android` / `check-css` / `check-presets` / `check-expressive` / `check-refs` / `node --test` / 两个 Google lint），以及样板回归（`audit.mjs examples/example.html`、`check-backkey.mjs examples/example.html`、`check-hierarchy.mjs examples/example.html`、`check-semantics.mjs examples/example.html`、`check-backkey-runtime.mjs examples/example.html`），全绿才继续。CI 的 `gate.yml` 在 `feat/**`、`main` 推送、`v*` 标签与 PR 上自动跑同一套检查，`main` 已启用必需 `gate` 与 `a11y` 检查与禁止强推。
4. **合入 `main`**：个人项目直接快进 `git push origin HEAD:main`，或开 PR 合并；**禁止强推 `main`**。推上去即发版，Actions 完成后 1–2 分钟 GitHub Pages 自动重建上线。
5. **收尾**：打标签 `git tag vX.Y && git push origin vX.Y`；分支可留可删；顺手把本地 `main` 指到最新（`git branch -f main HEAD`，不在 `main` 分支时）。

## 许可

核心与表现层代码（`tokens.css`、`soft-card.css`、`expressive-tokens.css`、`expressive.css`、文档与脚本）采用 [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE)。`expressive/vendor/dawnui/` 为 DawnUI 的 **PolyForm Noncommercial 1.0.0**（仅非商业，保留 `Required Notice` 与 `LICENSE.md`），不并入 MITNC；`expressive/vendor/xiaxia/` 为 MIT（保留 `LICENSE.txt`）。完整清单见 `THIRD-PARTY-NOTICES.md`。
