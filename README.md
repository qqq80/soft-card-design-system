# 柔和卡片 · 网页与安卓通用 UI 设计规范

一套可跨项目复用的界面设计规范：**浅灰底 + 纯白大圆角卡片 + 单一强调色 + 毛玻璃悬浮胶囊**。
不绑定业务，适用于 **网页（Web、PWA、移动端 H5）与安卓（WebView 壳、Compose 原生）**；两端共用同一套令牌与组件外观，只按平台分化交互。换项目时只需替换一组主色，其余全部沿用。

从 v1.1 起本仓库同时是一个**可被 AI 代理加载的设计技能（Agent Skill）**（入口 `SKILL.md`、分册、组件、脚本、用例）；v2.0 起补齐 **网页 + 安卓双端**：安卓令牌映射 `android/DSTheme.kt`、平台差异与壳集成规范、Google DESIGN.md 兼容入口 `DESIGN.md`；v3.0 起动效收敛为 **3 条曲线、5 档时长**（逐条标注开源出处），组件样式全部令牌化，并由 `scripts/check-css.mjs` 拦截写死的圆角 / 字号 / 间距 / 时长 / 曲线 / 层级；v3.1 补入 Stringers Craft Floor 的反 AI 味底线与 60fps 动效纪律，并更正致谢归类；v3.2 确立「上游取用」：缺现成风格 / 动效 / 流程 / 设计 Skill 先去 Stringers 取（`references/upstream.md`），资产不入库、不造轮子；v3.3 把「分支开发、攒够一版再推 `main` 发版」写进仓库规则（见 `AGENTS.md › 分支与发布`）；v3.4 把规范文字与组件实现对齐：松手回弹与折叠箭头回到 `0.40s`（`--ui-dur-slow`）、图标选中过冲收到 `1.065`（6.5%）、45ms 错峰明确为延迟间隔，`check-css.mjs` 新增拦截裸写 `ease` / `linear` 与非 45ms 延迟；v3.5 接入网页动效上游「夏夏动效库」（MIT）与非商业微交互上游「DawnUI」（PolyForm Noncommercial 1.0.0），与移动端上游 Stringers 互补，同样只取参数、结构与交互检查项，资产不入库；DawnUI 另标非商业许可边界。v4.0 拆出**表现层（Expressive Tier）** 双轨子规范：核心克制层不变，显式开启 `data-surface="expressive"` 才生效；现成微交互直接取上游（DawnUI 8 个隔离为非商业、夏夏 2 个 MIT），弹簧参数参考 Stringers，核心仍不依赖 `vendor/`；v4.1 接入同作者自产上游 Vela UI（MIT 可商用）的结构与工程纪律，新增核心组件 `.sc-theme-toggle` / `.sc-toast-stack`，补入 JS 计时跟令牌、WebView rAF 时钟分叉、减弱动态双保险与预设层协议门禁；v4.2 主色由翡翠绿换为雾靛蓝（54 对对比度全部重算），并新增「应用启动图标」规范：图标一律「中性浅底 + 主色图形」，禁止主色满铺当图标底，AI 打包 app 时照配方出 adaptive icon 与 PWA maskable 图标。；v4.3 强调色不再圈死：参照 REX-Player 的种子色思路，入库 7 套预校验主题色预设（`presets/*.css`，运行时 `data-accent` 叠加）与烘焙脚本 `apply-preset.mjs`（静态写死一套），项目按气质与项目特色选色。

- 在线预览：[核心规范](https://qqq80.github.io/soft-card-design-system/) · [主题色预设](https://qqq80.github.io/soft-card-design-system/presets.html) · [表现层展台](https://qqq80.github.io/soft-card-design-system/showcase.html)
- 当前版本：**v4.3**（2027-01）
- 样板页（只引 `tokens.css` + `soft-card.css`）：`examples/example.html`；表现层展台：`showcase.html`（显式启用 `data-surface="expressive"`，含现成组件实机）

> 视觉与动效语言源自 [清心记](https://github.com/qqq80/qingxinji) v1.3 改版，借鉴了 [Melody](https://github.com/Haif-07/Melody) 的 Miuix 风格卡片与交互逻辑，并去掉了全部业务绑定后独立成册。针对清心记的专用规范保留在清心记仓库的 `design-system/` 目录。

## 仓库内容

| 文件 | 作用 |
|---|---|
| `SKILL.md` | **AI 代理入口**：模式（评审 / 改进 / 新建 / 安卓 / 审计 / 换肤 / 提示词）、参考索引、使用规则、红线、常用命令 |
| `DESIGN.md` | **Google DESIGN.md（alpha）兼容入口**：YAML 令牌 + 固定章节，可 `npx @google/design.md lint` 校验并 `export` 为 CSS 变量 / Tailwind / DTCG |
| `DESIGN-EXPRESSIVE.md` | **表现层子规范**（Google DESIGN.md 兼容，lint 0 error）：显式开启的炫酷层；舞台 / 排版 / 表现层五时长三曲线 / 组件清单 / 许可边界 |
| `showcase.html` | **表现层实机展台**（零外链，直接打开）：首屏 1 个 + 展台 9 个共 10 个上游现成组件 iframe（DawnUI 8 + 夏夏 2）+ 表现层规则 + 场景配方；支持深浅色切换 |
| `AGENTS.md` | 仓库导航与改动约定（给编码代理与维护者） |
| `index.html` | 规范说明页（单文件、零依赖，浏览器直接打开）。13 章：原则 / 色彩 / 字体 / 尺度 / 布局 / 组件 / 动效 / 主题与无障碍 / 正误 / 落地 / 评审 / 网页与安卓 / 表现层；支持深浅色切换、色块点击复制 HEX、组件活样例、可勾选清单 |
| `tokens.css` | 核心设计令牌（**核心唯一数值来源**）：`:root` 浅色、`[data-theme="dark"]` 深色、`html[data-bigfont]` 大字，共 **74** 条 `--ui-*` 变量（含遮罩、3 条曲线、5 档时长、7 档层级），可直接复制进项目 |
| `soft-card.css` | 核心组件样式表（`.sc` 作用域）：卡片、按钮、标签、徽标、横幅、分段、开关、输入、列表、二级页头、弹层、底栏、顶栏胶囊；颜色、圆角、字号、间距与动效全部走 `var(--ui-*)`；阴影走 `--ui-shadow-*` 令牌，组件局部柔影用 `color-mix` 从令牌派生（`check-css.mjs` 校验，不检查 `box-shadow`） |
| `expressive-tokens.css` | 表现层令牌（`--ex-*` 独立命名空间，仅 `[data-surface="expressive"]` 生效）：5 时长 + 1 错峰 + 3 曲线 + 舞台 / 光感 / 展示字号；不覆盖任何 `--ui-*` |
| `expressive.css` | 表现层舞台与版式（`.sx-*`）：首屏 / 章节 / 展台卡 / 规则表 / 滚动揭示；不手搓微交互，按钮 / 卡片 / 标签继续用 `.sc-*`；内置减弱动态降级 |
| `expressive/vendor/` | 表现层现成组件（**核心不依赖**）：`dawnui/` 8 个交互组件（**PolyForm Noncommercial 1.0.0，隔离且仅非商业**）、`xiaxia/` 2 个 MIT 组件（`nav-label` / `count-roll` + 嵌入壳）；保留各自许可与 `Required Notice` |
| `android/DSTheme.kt` | 安卓核心令牌映射（Jetpack Compose）：`DSColorLight / DSColorDark`、`DSSpace`、`DSRadius`、`DSType`、`DSMotion`，与 `tokens.css` 一一对应（`DSType` 8 档字阶、`DSMotion` 3 曲线 5 时长） |
| `android/DSExpress.kt` | 表现层安卓映射：`DSExpressMotion`（5 时长 / 3 曲线 / 错峰 70ms）与 `DSExpressSpring`（Stringers MIT 弹簧 response 0.42 / damping 0.68；叠卡 0.50 / 0.85），由 `check-expressive.mjs` 校验 |
| `examples/example.html` | 只引 `tokens.css` + `soft-card.css` 的落地样板，含主题 / 大字切换、底栏指示器、弹层交互 |
| `THIRD-PARTY-NOTICES.md` | 第三方组件与许可告知：DawnUI 非商业边界、夏夏 MIT、Stringers 参数来源 |
| `references/` | 分册：`tokens.md`、`components.md`、`layout.md`、`motion.md`、`accessibility.md`、`platforms.md`（网页 vs 安卓）、`android.md`（WebView 壳与 Compose）、`expressive.md`（表现层落地、现成组件与配方）、`prompts.md`（提示词）、`upstream.md`（上游取用：Stringers，不造轮子）、`review.md`、`build.md`、`audit.md`、`checklists.md` |
| `scripts/contrast.mjs` | 对比度校验（零依赖）：浅 / 深 54 对配对，或单查一对 `--fg … --bg …` |
| `scripts/check-tokens.mjs` | 令牌一致性：`tokens.css` ↔ `index.html` 内联与 `#tokenCode` ↔ `references/tokens.md` 颜色表；组件与示例页不得写死颜色 |
| `scripts/check-android.mjs` | 安卓映射一致性：`tokens.css` ↔ `android/DSTheme.kt`（颜色含遮罩 ARGB、间距、圆角、字号、动效时长与曲线） |
| `scripts/check-css.mjs` | 字面量检查：`soft-card.css` 与 `examples/*.html` 不得写死圆角 / 字号 / 间距 / 颜色、动效时长与曲线、裸写 `ease` / `linear`、`z-index`，也不得写非 45ms 的延迟（须走 `var(--ui-*)`） |
| `scripts/check-refs.mjs` | 文档路径、锚点与 `分册 › 标题` 式引用校验 |
| `scripts/check-backkey.mjs` | 安卓 WebView 壳返回键契约：页面必须定义 `window.dsBack()`、禁用自定义返回接口名、壳必须调用 `dsBack` 并消费 `true`（出包前 0 条 P0） |
| `scripts/check-expressive.mjs` | 表现层校验（8 项）：`--ex-*` 令牌、与核心隔离、舞台/嵌入壳字面量、作用域与减弱动态、showcase 本地 iframe、DawnUI / 夏夏许可、`DSExpress.kt` 映射、文档入口 |
| `scripts/audit.mjs` | 对外部 CSS / HTML 的启发式审计：写死颜色、小字号、减弱动态缺失、`outline:none`、循环动画、滥用玻璃模糊 |
| `evals/cases.json` | 20 条中文评审 / 新建 / 审计 / 改进 / 安卓 / 动效收敛 / 上游取用 / 表现层用例（含期望与禁止项） |
| `LICENSE` | MIT + NO CLAUDE License (MITNC-1.0) |

`scripts/*.test.mjs` 是上述脚本的 `node --test` 自测。

## 三种用法

### 1. 人读

浏览器直接打开 `index.html`（或在线 Pages）。先看 01 原则与 06 组件；要落地看 10；要评审看 11；做安卓看 12。想看炫酷层与现成组件实机打开 `showcase.html`，规则读 `DESIGN-EXPRESSIVE.md`。

### 2. 用到项目里

**网页 / H5**

1. **复制两个文件** — `tokens.css`、`soft-card.css` 放进项目；`tokens.css` 在前，`soft-card.css` 在后。`--ui-*` 前缀可保留，也可全局改名。
2. **换主色** — 只替换 5 个值，浅色与深色各一套：

   | 令牌 | 浅色默认 | 深色默认 | 用途 |
   |---|---|---|---|
   | `--ui-primary` | `#3E7CB1` | `#8CBCDF` | 图形、图标、装饰 |
   | `--ui-primary-strong` | `#2A5D8F` | `#8CBCDF` | 正文级文字、主按钮底 |
   | `--ui-primary-2` | `#7FA9D1` | `#A9CFE9` | 渐变、次级图形 |
   | `--ui-primary-soft` | `#E3EDF6` | `#1C2C3A` | 选中态浅底、标签底 |
   | `--ui-on-primary` | `#FFFFFF` | `#0A1420` | 主色上的文字 |

   改完跑 `node scripts/contrast.mjs tokens.css`（或 `--fg … --bg …` 单查）。
3. **拼三件套** — 页面 = 大标题页头（`.sc-head`）+ 28 圆角卡片（`.sc-card`）+ 底部悬浮胶囊（`.sc-tabbar`，高 64、胶囊圆角）；其余组件按 `references/components.md` 用 `.sc-*` 类。整页骨架照抄 `examples/example.html`。
4. **按清单验收** — `references/checklists.md`：字号下限 12px、触控区 ≥ 44px、对比度（正文 ≥ 4.5:1，图形 ≥ 3:1）、减弱动态、深色与大字在 320px 下不溢出。
5. **缺现成模式先取上游** — 新风格、新动效、新流程或专项设计 Skill 不在本仓库时，按 `references/upstream.md` 去 Stringers 取现成的，只抽参数与结构并换成 `--ui-*` 令牌；上游资产不入库，也不自造曲线 / 时长 / 圆角。

**表现层（演示 / 汇报 / 落地页 / 高光时刻，可选）**

1. **显式启用** — 在 `html` 上加 `data-surface="expressive"`，按顺序引 `tokens.css` → `soft-card.css` → `expressive-tokens.css` → `expressive.css`；业务内容继续用 `.sc-*`。
2. **取现成组件** — 从 `expressive/vendor/` 直接选（DawnUI 8 个、夏夏 2 个），放进 `.sx-tile-stage` / `.sx-hero-stage`；**不手搓复杂微交互**。参考 `showcase.html` 与 `references/expressive.md › 组合配方`。
3. **守住边界** — 同屏 2 个主动动效组件（演示页可 3 个）、一个 `.sc-btn-primary`；只在白名单场景用；DawnUI 目录仅非商业（商业项目删除该目录或取得授权），详见 `THIRD-PARTY-NOTICES.md`。
4. **验收** — `node scripts/check-expressive.mjs`；浏览器看 320 / 390 / 1280 × 浅 / 深 / 大字，且 `prefers-reduced-motion: reduce` 下无动效。

**安卓**

1. **WebView 壳（默认）** — 页面仍是同一份单文件 HTML；按 `references/android.md` 配壳：`viewport-fit=cover`、边缘到边、`textZoom=100` + `data-bigfont`、关闭 `setForceDark`、返回键转给 `window.dsBack()`、关掉边缘光晕与双指缩放。
2. **Compose 原生（可选）** — 复制 `android/DSTheme.kt` 进项目，令牌用 `dsColors()` / `DSSpace` / `DSRadius` / `DSType` / `DSMotion`；改完跑 `node scripts/check-android.mjs`。
3. **平台差异** — 导航、返回、长列表、表单、删除确认、弹窗、底部操作栏、手势 8 个场景的网页 / 安卓分工见 `references/platforms.md`。

### 3. 给 AI 代理用

- 把本仓库作为 Agent Skill 目录：入口 `SKILL.md`（`name: soft-card-design`），参考按需从 `references/` 加载。支持 Git submodule、直接复制目录，或把 `SKILL.md` 路径写进项目的代理规则文件（`AGENTS.md` 等）。
- 也可以用 `DESIGN.md`：任何支持 Google DESIGN.md 的工具可 `npx @google/design.md lint DESIGN.md`、`export`；提示词模板在 `references/prompts.md`。
- 代理会做的事：按 `references/review.md` 出带评分卡的评审；按 `references/build.md` 写页面；按 `references/android.md` 配壳与写 `dsBack()`；按 `references/audit.md` 查代码；改色后跑 `scripts/contrast.mjs` 与 `scripts/check-android.mjs`。
- `evals/cases.json` 可当作回归清单，对比「不带规范 / 带规范」两次答案。

## 必须守住的约定

- 颜色一律走 `var(--ui-*)`，不写死色值；深色主题只替换令牌，不为深色单独写样式。
- 强调色只有一个（主色）；金色只用于荣誉/提示，暖色只用于警示与错误。
- 卡片不描边、不重投影；用留白和 28 圆角分组，卡片间距 12px。
- 圆角只有四档：12 / 16 / 28 / 999（按钮与分段滑块走 999，输入走 16，横幅与底部弹层顶角走 28）；间距走 4px 网格。
- 动效只解释因果：只用 `transform` / `opacity` 与 3 条曲线（`--ui-ease-standard/emphasized/spring`）、5 档时长（`--ui-dur-press/fast/base/slow/enter`）；过冲只限 `spring` 且峰值 6.5%（图标选中 0.82 → 1.065 → 1）；45ms 错峰步进只作延迟间隔，不算时长档；全部可被 `prefers-reduced-motion` 关闭。
- 组件与示例页不写死圆角、字号、间距、颜色、时长、曲线与 `z-index`，一律走 `var(--ui-*)`；不裸写 `ease` / `linear` 缓动关键字；由 `node scripts/check-css.mjs` 拦截。
- 底栏常驻，不因滚动收缩、隐藏或改变高度。
- 克制、不制造焦虑：不用大红大叉，不用闪动倒数，错误用浅暖底 + 深暖字说明原因。
- 文字对比度 ≥ 4.5:1（浅 / 深各 27 对已校验）；`primary` 不写正文，`primary-strong` 才承载文字与主按钮。
- 网页与安卓共用同一套令牌：改 `tokens.css` 必须同步 `android/DSTheme.kt` 与 `index.html` 内联，并跑 `check-tokens` / `check-android` / `check-css`。
- 安卓页面必须逐级返回（`window.dsBack()` 唯一入口；按叠层 灯箱 → 弹层/确认框 → 全屏展开层 → 子页 → 非首页页签 依次关闭，一级首页才退出），系统字体放大只切 `data-bigfont`，深色不强制反色。
- 不造轮子：本仓库没有的现成风格 / 动效 / 流程 / 设计 Skill，先按 `references/upstream.md` 去上游取现成——移动端原生 / 风格 / 流程 / Skill 查 Stringers，网页动效与交互细节查夏夏动效库，可商用网页组件结构与工程门禁查 Vela UI（均 MIT），网页成品微交互查 DawnUI（**PolyForm 非商业许可**）；核心层只取参数、结构与检查项，资产不入库；表现层可直接使用 `expressive/vendor/` 现成组件（DawnUI 目录隔离、仅非商业，夏夏 MIT）。
- 表现层双轨：核心 `tokens.css` / `soft-card.css` 不引用 `--ex-*` 与 `expressive`；表现层只在 `data-surface="expressive"` 下生效、不覆盖 `--ui-*`，复杂微交互取现成组件不手搓，所有自绘动效可被 `prefers-reduced-motion` 关闭。
- 分支开发、`main` 发版：日常改动留在分支（推分支不触发 Pages），攒够一版且校验全过再合入 `main`；`main` 只快进、不强推，发版打标签。

## 自检命令

```bash
node scripts/contrast.mjs                      # tokens.css 全部配对（54 对）
node scripts/contrast.mjs --fg "#2A5D8F" --bg "#FFFFFF"
node scripts/check-tokens.mjs                  # tokens.css ↔ index.html ↔ tokens.md
node scripts/check-android.mjs                 # tokens.css ↔ android/DSTheme.kt
node scripts/check-css.mjs                     # soft-card.css 与示例页令牌化（无字面量）
node scripts/check-presets.mjs                 # 换主色 / 预设层协议门禁（AA、时长单调、默认零漂移、官方预设校验）
node scripts/apply-preset.mjs --list           # 官方主题色预设：--set <slug> 烘焙 / --reset 恢复默认
node scripts/check-expressive.mjs              # 表现层令牌 / 隔离 / 许可 / showcase / 安卓映射（8 项）
node scripts/check-refs.mjs                    # 引用与路径
node scripts/audit.mjs path/to/app.css         # 外部项目审计（启发式）
node scripts/check-backkey.mjs page.html --shell MainActivity.java  # 安卓 WebView 壳返回键契约
node --test scripts/*.test.mjs                 # 脚本自测
npx @google/design.md lint DESIGN.md           # 核心 DESIGN.md 兼容校验（0 error）
npx @google/design.md lint DESIGN-EXPRESSIVE.md # 表现层子规范校验（0 error）
```

## 分支与发布

`main` 是发布线（GitHub Pages 从 `main` 构建），分支是工作区。**不想频繁发版，就把改动留在分支上**：推分支不会更新线上页面；攒够一版、全量校验通过，再推 `main` 发版。

1. 开分支：不在 `main` 分支时先 `git fetch origin main:main` 同步本地 `main`，再 `git switch -c feat/v4.2`（一版一条）。
2. 开发中：在分支上随时 commit / push（`git push -u origin feat/v4.2`），可当远端备份；推分支不影响线上。
3. 发版前：跑完上面的全部自检命令（含两个 Google lint），全绿。
4. 发布：`git push origin HEAD:main` 快进，或开 PR 合并；**不要强推 `main`**。推送后 1–2 分钟 Pages 自动重建上线。
5. 收尾：`git tag v4.2 && git push origin v4.2`；分支可留可删。

完整规则（给 AI 代理与维护者）见 `AGENTS.md › 分支与发布`。

## v4.3 改了什么

- **强调色不再圈死**：v4.2 把主色换成雾靛蓝解决了「默认太丑」，但规范仍然只有一个默认值；v4.3 参照 REX-Player 的种子色思路（只定种子、色板由门禁保证），把默认值降级为「预设之一」，入库 **7 套官方主题色预设** `presets/{emerald,terracotta,violet,rose,ocean,slate,moss}.css`——每套只覆盖主色系 12 键（5 主色 + focus + heat-0..4）的浅 / 深两套值，全部预校验 WCAG AA；
- **两种接入方式**：产品内多主题用运行时叠加（`presets/<slug>.css` + `<html data-accent="<slug>">`，`data-theme="dark"` 自动切深色值）；单文件 HTML / WebView 壳用 `node scripts/apply-preset.mjs --set <slug>` 静态烘焙（同步写 `tokens.css`、`index.html`、`android/DSTheme.kt` 与文档颜色表，`--reset` 恢复默认），烘焙后全部门禁保持全绿；
- **门禁升级**：`check-presets.mjs` 4 → 5 项，新增「官方预设键合规 + 浅深齐备 + WCAG AA」自动校验（覆盖非主色系键会被拦下）；`references/tokens.md` 新增「官方主题色预设」节（选型表 + 接入方式），`SKILL.md` 加路由与触发词「主题色 / 换主题 / 选配色」；
- **版本**：`README` / `index.html` / `showcase.html` v4.3，`DESIGN.md` `4.3.0`。

## v4.2 改了什么

- **主色换为雾靛蓝**：`primary #3E7CB1` / `primary-strong #2A5D8F` / `primary-2 #7FA9D1` / `primary-soft #E3EDF6`，深色 `#8CBCDF` 一系；`--ui-heat-0..4`、`--ui-focus`、`android/DSTheme.kt`、`index.html`（含 `#tokenCode` 零漂移）与全部文档示例同步替换；54 对对比度全部重算通过（如 `primary-strong`/`surface` 6.86:1、`on-primary`/`primary-strong` 6.86:1），金色 / 警示 / 信息等语义色不变；
- **新增「应用启动图标」规范**（`DESIGN.md › App Icon`）：启动图标不是 UI 的一角，**禁止 `primary` 满铺当底色**——一律「中性浅底（`--ui-bg` / `--ui-bg-soft`）+ `primary-strong` 单色图形」，可选「卡上卡」层次；Android adaptive icon（background / foreground / monochrome、day-night 两套）与 PWA maskable（图形 60–70%）给出具体配方；`references/android.md` 新增落地表与验收项、`references/platforms.md` 补 PWA 条目、`SKILL.md` 加路由与触发词；
- **版本**：`README` / `index.html` / `showcase.html` v4.2，`DESIGN.md` `4.2.0`。

## v4.1 改了什么

- **新增两个核心组件**：按 `--ui-*` 令牌与柔和卡片视觉语言重写 `.sc-theme-toggle`（48×28 日月图标旋转、`role="switch"`、`--ui-dur-slow` spring 位移）与 `.sc-toast-stack` / `.sc-toast`（底部居中、最多 3 条、旧项下沉变淡、`aria-live` 播报、无线性进度条）；同步 `index.html` 第 06 节活样例、`examples/example.html`、`references/components.md` 与组件对照表；
- **接入 Vela UI 上游**：登记 [Vela UI](https://github.com/qqq80/vela-ui)（MIT 可商用，同作者自产上游）到 `references/upstream.md`、`README` 致谢与 `THIRD-PARTY-NOTICES.md`；只借组件结构、交互状态顺序与工程纪律，不搬 `--v-*` 令牌、电光青柠色板与霓虹 / WebGL 场景动效；
- **JS 计时与 WebView 时钟硬规则**：`references/motion.md`、`android.md`、`checklists.md` 补入「JS 等待时长读 `--ui-dur-*` 或由 `transitionend` 驱动」「补间统一用 `performance.now()`，不与 rAF 回调时间戳混用（安卓 WebView 时钟起点分叉会让动画停不下来）」；`scripts/audit.mjs` 新增两条 P1 检查与自测；
- **减弱动态双保险与 kill-switch**：令牌层兜底之外，独立组件 / 单文件 HTML 保留显式 `@media (prefers-reduced-motion: reduce)` 守卫，JS 补间前查媒体查询；`soft-card.css` 与 `index.html` 同步支持 `html[data-motion="reduce"]` 手动开关；
- **主题预设层协议与门禁**：`references/tokens.md` 沉淀正交覆盖协议（颜色 × 强调色 × 动效、默认零漂移、WCAG AA、时长单调、reduced-motion 收敛），新增 `scripts/check-presets.mjs`（4 项）与自测；
- **版本与用例**：`README` / `index.html` / `showcase.html` v4.1，`DESIGN.md` `4.1.0`；`evals/cases.json` 20 → 23 条（`version: 8`）。

## v4.0 改了什么

- **双轨子规范**：核心柔和卡片层（`tokens.css` / `soft-card.css` / `DESIGN.md`）零改动；新增表现层 `expressive-tokens.css`（`--ex-*` 独立命名空间：5 时长 + 错峰 70ms + 3 曲线 + 舞台 / 光感 / 展示字号）与 `expressive.css`（`.sx-*` 舞台 / 章节 / 展台 / 滚动揭示），只在 `<html data-surface="expressive">` 显式启用；核心样式不引用 `--ex-*`；
- **用现成组件，不手搓**：新增 `expressive/vendor/`，直接收录上游现成实现——DawnUI 8 个交互组件（`glass-metrics`、`pop-up-card`、`free-fall`、`peel-reveal`、`success-rate`、`run-counters`、`viewfinder`、`dawn-signal`）与夏夏动效库 2 个 MIT 组件（`nav-label` 伸缩标签底栏、`count-roll` 回弹滚字）；`showcase.html` 实机 iframe 展台 + 规则 + 场景配方；
- **许可隔离**：DawnUI 保留完整 `LICENSE.md`、`Required Notice` 与许可头，**PolyForm Noncommercial 1.0.0 仅非商业**，隔离在 `vendor/dawnui/` 不并入 MITNC，商业项目删除该目录或取得授权；夏夏保留各自 `LICENSE.txt`（MIT）；新增 `THIRD-PARTY-NOTICES.md` 与 `expressive/vendor/README.md`；
- **安卓映射**：新增 `android/DSExpress.kt`（`DSExpressMotion` 5 时长 / 3 曲线 / 错峰，`DSExpressSpring` 取自 Stringers MIT 弹簧参数 response 0.42 / damping 0.68 与叠卡 0.50 / 0.85），由新脚本校验；
- **校验与文档**：新增 `scripts/check-expressive.mjs`（8 项：令牌 / 隔离 / 字面量 / 作用域与减弱动态 / showcase / 许可 / 安卓 / 文档入口）与测试；新增 `DESIGN-EXPRESSIVE.md`（Google lint 0 error）、`references/expressive.md`；README / SKILL / AGENTS / index / upstream / motion / prompts / checklists / evals 同步，用例 16 → 20（`version: 7`）；`index.html` 升 v4.0 并新增第 13 节表现层入口。

## v3.5 改了什么

- **接入三个上游**：`references/upstream.md` 新增 [夏夏的 AI 灵感动效库](https://github.com/xiaxia-motion/xiaxia-motion-library)（MIT，38 期、362 组独立动效、265 组真实交互，纯网页实现）与 [DawnUI](https://github.com/csuyincs-creator/dawnui)（**PolyForm Noncommercial 1.0.0**，387 个网页微交互、单文件导出、只读 MCP），与移动端上游 Stringers 互补；映射表、索引命令、取用流程与边界同步更新，DawnUI 单独标注非商业许可隔离；
- **明确取用边界**：只借状态顺序、手势与落点节奏、交互可用性做法与中文提示词写法；不搬 Canvas / SVG / WebGL 逐帧源码、ZIP 或提示词原文；霓虹 / 浮光 / 拟物粒子等炫技效果不进入柔和卡片体系；数值仍落回 3 曲线 5 时长、过冲 ≤6.5%、只 `transform` / `opacity`；
- **交互可用性检查**：`references/checklists.md › 上线前检查清单` 新增「拖拽取消、键盘操作、`reducedMotion` 跟随系统、状态播报」四项，`references/review.md` 与 `references/motion.md` 同步；
- **文档与用例**：`README.md`「开源对标」「致谢」补夏夏动效库与 DawnUI，`SKILL.md` / `AGENTS.md` / `DESIGN.md`（`3.5.0`）/ `index.html` 版本 v3.5；`evals/cases.json` 加第 15 条网页动效上游取用用例与第 16 条非商业许可边界用例（`version: 6`）。

## v3.4 改了什么

- **组件动效对齐规范表**：`soft-card.css` 的 `.sc-btn-primary / .sc-btn-ghost / .sc-btn-warn / .sc-chip / .sc-row / .sc-chev` 松手回弹由 `--ui-dur-base`（0.30s）改回 `--ui-dur-slow`（0.40s `spring`）；`.sc-page` 换色由 0.35s `ease` 改为 `--ui-dur-fast` `standard`；`box-shadow` / 背景等非形变过渡补上 `standard` 曲线；底栏页签按压由 `scale(.94)` 改为 `.95` 并走 `--ui-dur-press`；
- **过冲收进 6.5% 上限**：`scTabPop`（`soft-card.css` 与 `index.html`）峰值由 `scale(1.1)`（10%）改为 `scale(1.065)`（6.5%），`references/motion.md` 与 `references/components.md` 的「图标选中」同步为 0.82 → 1.065 → 1；
- **45ms 错峰定性为延迟间隔**：明确它不是时长档，只允许写在 `transition-delay` / `animation-delay`（`calc(var(--i) * 45ms)`）；规范页错峰演示由 `.09s` / `.18s` 改为 `calc(var(--i) * 45ms)`；
- **`check-css.mjs` 补漏**：新增拦截 transition / animation 里的裸写缓动关键字（`ease` / `ease-in` / `ease-out` / `ease-in-out` / `linear`），以及 `transition-delay` / `animation-delay` 里除 45ms 以外的写死延迟；自测 7 → 9 项；
- **规范页与文档表述对齐**：`index.html` 的组件活样例全部换成三条曲线 / 五档时长令牌；列表主文案 14.5px → 15px（与 `.sc-r-txt` 一致）；字阶说明改为「8 档令牌 + 页面展示字号（64 / 28 / 17 属建议值，不进令牌）」；阴影说明改为「三档基础 + `lg` / `glass-shadow`，组件局部柔影用 `color-mix` 派生」；`README` / `tokens.md` / `checklists.md` / `motion.md` 同步；`soft-card.css` 文件头去掉过期的 v1.1；
- **Windows 兼容**：`check-refs.mjs` 的 frontmatter 正则兼容 CRLF，新增 `.gitattributes` 固定 LF，Windows 克隆不再误报 `SKILL.md 缺少 frontmatter`；
- **版本号与发布**：README / 规范页 v3.4，`DESIGN.md` `3.4.0`；发版后打 `v3.4` tag（此前仓库 0 个 tag / release）；清理已合入 `main` 的 `feat/v2-web-android` 分支。

## v3.3 改了什么

- **写入「分支与发布」规则**：`AGENTS.md` 新增 `## 分支与发布`，`README.md` 新增「分支与发布」小节与约定，`SKILL.md` 使用规则与 `DESIGN.md` Usage Notes 同步——分支开发、`main` 发版；推分支不触发 Pages，攒够一版且全量校验通过后快进合入 `main`；不强推 `main`，发版打标签；
- **版本号**：README / 规范页 v3.3，`DESIGN.md` `3.3.0`；规范数值、组件、用例未动。

## v3.2 改了什么

- **新增 `references/upstream.md`「上游取用（不造轮子）」**：把 Stringers（`komako-workshop/stringers`，MIT）当作现成参考上游——需要新视觉风格、动效手感、交互流程或专项设计 Skill 时先去取，再映射到本系统。文档给出 9 类需求的取用映射表（风格卡 / 100 个 60fps 动效 / 160 组流程 / 780+ 设计 Skill / Craft Floor / 预检 / 市场）、四步流程与边界，并明确「上游资产不入库，只留入口与规则」以保持轻量；
- **文档入口接入**：`SKILL.md` 增 Upstream 模式与使用规则，`AGENTS.md` 增代理约定，`README.md` 增落地步骤与约定，`DESIGN.md` 更新 Style References 与 Usage Notes（版本 `3.2.0`）；
- **分册接入**：`references/build.md`（缺组件先查上游再拼）、`components.md`（组件先查上游）、`motion.md`（先抽上游弹簧参数再映射三曲线五时长）、`prompts.md`（生成前先查上游）、`review.md` / `checklists.md`（评审与上线前查上游取用与边界）；
- **用例**：`evals/cases.json` 追加第 14 条「上游取用 / 不造轮子」，`version: 4`；`evals/README.md` 同步；
- **规范页**：`index.html` 落地章节提示上游取用与边界，版本号 v3.2。

## v3.1 改了什么

- **致谢归类更正**：此前把 `Stringers`（什么值得做）写成「文档组织参考」并不准确——它没有影响文档组织；真实关系是**移动端工艺底线与 60fps 动效的理念启发**，且最初的需求就把它的「去 AI 廉价感」列为参照。现已在「致谢」与「开源对标」中改正，并补上仓库链接（`komako-workshop/stringers`，MIT）；
- **反 AI 味底线纳入规范**：读其仓库 `skills/stringers/` 下的 `craft-floor.md` 并按「网页 + 安卓」改写，新增 `references/checklists.md › 反 AI 味底线`：真实内容（不编评分 / 用户数 / 销量，不造紧迫倒计时，不隐藏价格）、不用渐变文字 / 装饰性进度环 / 迷你趋势图 / 大数字盒凑版面、不为每一行贴彩色方块图标、不在标题上叠 kicker、不用皇冠 / 钻石 / 闪光贴纸暗示 Pro、不卡中卡；
- **动效纪律补全**：读其 `motion.md`，在 `references/motion.md › 实现约束` 增「合成层与 60fps」「触觉只在原生」两条，并在 `DESIGN.md` 的 Style References 增 Stringers 一行；
- **DESIGN.md**：Don'ts 追加 4 条（#26–#29），版本 `3.1.0`，Google lint 仍 0 error；
- **评审与规范页**：`references/review.md` 增 `反 AI 味检查` 小节并在评审步骤加载该清单；`references/components.md › 列表与二级页头` 注明 `.sc-r-ico` 可选；`index.html` 修正 v3.0 遗漏的「四类曲线」→「三条曲线」，版本号 v3.1。

## v3.0 改了什么

- **动效收敛**：曲线 5 → **3** 条（`standard` Fluent 2 / `emphasized` M3 / `spring` Open Props，逐条注明出处）、时长 8 → **5** 档（100 / 200 / 300 / 400 / 500ms，对齐 Fluent 2 与 M3 档位）；过冲只保留在 `spring`，峰值由 9.8% 降到 **6.5%**；
- **令牌 77 → 74**：删 2 条曲线、3 条时长，新增 `--ui-fs-page`（23px）与 `--ui-fs-micro`（11px），字阶扩为 8 档；`html[data-bigfont]` 同步 8 个 `--ui-fs-*`；`DSType` 加 `page` / `micro`，`DSMotion` 改为 3 曲线 5 时长；
- **组件全面令牌化**：`soft-card.css` 的圆角、字号、间距、行高全部改为 `var(--ui-*)`（0 处绕过）；修复 `:focus-visible` 把任意组件焦点圆角压成 6px 的 bug；底栏 62 → **64px**、指示器 0.40s `standard`、胶囊圆角；主按钮胶囊、输入 `radius-md`、横幅 `radius-lg`、弹层顶角 28 与把手全圆、分段 / 开关补 48px 点击热区；
- **新增 `scripts/check-css.mjs`**：扫描 `soft-card.css` 与 `examples/*.html`，拦截绕过令牌的圆角 / 字号 / 间距 / 颜色 / 时长 / 曲线 / `z-index` 字面量（含 7 项自测）；示例页同步令牌化；
- **测试与用例**：`scripts/check-tokens.test.mjs`、`check-android.test.mjs` 更新，`node --test scripts/*.test.mjs` 共 24 项；`evals/cases.json` 加第 13 条动效收敛用例；
- **文档同步**：规范页 `index.html`（v3.0，曲线 / 时长表、字阶、组件活样例）、`references/` 全部分册、`DESIGN.md`（Google lint 0 error，74 令牌）、README（含「开源对标」与「致谢」）/ SKILL / AGENTS / evals。

## v2.0 改了什么

- **网页 + 安卓双端**：新增 `references/platforms.md`（8 场景差异矩阵）、`references/android.md`（WebView 壳配置清单、返回键约定、最小壳代码、Compose 对照、验收清单）、`references/prompts.md`（网页端 / 安卓端提示词模板）；
- **令牌扩容 56 → 77**：新增遮罩 `--ui-overlay`、5 条缓动曲线 `--ui-ease-*`、8 档时长 `--ui-dur-*`、7 档层级 `--ui-z-*`；`soft-card.css` 中写死的曲线、时长、`z-index` 全部改为令牌引用；
- **安卓令牌映射**：新增 `android/DSTheme.kt`（Compose）与 `scripts/check-android.mjs`（6 项一致性校验 + 自测），改令牌必须两端同步；
- **Google DESIGN.md 兼容入口**：新增 `DESIGN.md`，`npx @google/design.md lint` 0 error，可 export；
- **规范页升 12 章**：新增第 12 章「网页与安卓」，顶栏加锚点，版本号 v2.0；
- **技能入口升级**：`SKILL.md` 增 Android / Prompt 模式、对齐平台差异与安卓红线；`evals/cases.json` 加 2 条安卓用例；README / AGENTS 同步改动约定。

## v1.1 改了什么

- 新增 `SKILL.md`、`AGENTS.md`、`references/`（9 篇）、`soft-card.css`、`examples/example.html`、`evals/`、三个校验脚本与测试；
- 修正对比度：`--ui-ink-3` 浅色 `#7C8880 → #67736C`、深色 `#7C8882 → #8B9690`；`--ui-primary-strong` 浅色 `#1F8A64 → #187654`；`--ui-focus` 同步为 `#187654`；`--ui-heat-4` 浅色改为主色深档 `#187654`，深色 `--ui-heat-3` 调为 `#35795B`；新增 `--ui-knob`（开关圆点）；
- 规范页新增第 11 章「评审」，顶栏加锚点；落地节补脚本与清单；`index.html` 内联令牌补齐字阶与大字块，与 `tokens.css` 逐条一致。

## 参考实现

- [清心记](https://github.com/qqq80/qingxinji) — 单文件离线 WebView 应用，本规范的完整落地实例（清心记版令牌为 `--qx-*`，结构同构但保留了自己的业务语义）。
- [Melody](https://github.com/Haif-07/Melody) — Miuix 卡片、悬浮胶囊与按压动效的灵感来源。

## 开源对标（v3.0）与工艺参考（v3.1）

以下数值、许可与检查项均按各项目源码核对；仅取用与令牌 / 尺寸 / 工艺检查直接相关的部分：

| 项目 | 许可 | 本系统落点 |
|---|---|---|
| Material 3 / AndroidX | Apache-2.0 | 底栏 64dp（`NavigationBarTokens`）、`EmphasizedDecelerate`（`emphasized` 曲线）与时长档位 |
| Fluent 2 | MIT | `curveDecelerateMid`（`standard` 曲线）、8 档时长收敛为 5 档 |
| Carbon | Apache-2.0 | 6 档 70–700ms 的时长阶梯参考 |
| Shopify Polaris | MIT | 12 档 50ms 步进思路（不采用其长时长档） |
| Open Props | MIT | `--ease-elastic-out-1`（`.5,.75,.75,1.25`，过冲 6.5%）作为 `spring` |
| shadcn/ui | MIT | 按钮 / 输入高度与水平内边距的尺寸基准 |
| Radix Themes | MIT | 间距 4 / 8 / 12 / 16 / 24 与圆角 3–16 的量级参考 |
| Stringers（什么值得做） | MIT | 上游现成库：300+ 风格卡（`design-md/`）、100 个 60fps 动效、160 组流程卡、780+ 设计 Skill；另有 Craft Floor 与 60fps 纪律（v3.1）。需要时按 `references/upstream.md` 取，不 vendor（v3.2）；表现层 `DSExpress.kt` 取其弹簧数值 response 0.42 / damping 0.68、叠卡 0.50 / 0.85（v4.0） |
| 夏夏的 AI 灵感动效库 | MIT | 网页动效上游：38 期、362 组独立动效、265 组真实交互 + 中文提示词，纯网页实现，与 WebView 直接匹配；表现层直接收录 `37-nav-label`（伸缩标签底栏）与 `38-count-roll`（回弹滚字）现成实现并保留 `LICENSE.txt`（v4.0） |
| DawnUI | **PolyForm Noncommercial 1.0.0（非商业）** | 网页微交互上游：387 个组件、单文件导出与只读 MCP；表现层原样收录 8 个交互组件于 `expressive/vendor/dawnui/`，保留 `Required Notice` 与 `LICENSE.md`；**仅非商业**，商业项目不得使用该目录，需作者授权（v4.0） |
| Vela UI（同作者自产） | MIT | 可商用网页组件结构与工程门禁上游（v4.1）：47 组件 + 6 blocks、零依赖内核与三框架薄封装；只借 `theme-toggle` / `toast-stack` 的结构与状态顺序、预设门禁思路、JS 计时跟令牌与 WebView rAF 时钟坑，按核心 `--ui-*` 重写，不搬 `--v-*` 令牌与电光青柠色板 |

## 致谢

这套规范是站在开源社区的肩膀上做出来的。数值、思路、检查项与公开格式均来自下列项目，只取用与设计令牌 / 尺寸 / 工艺检查 / 工具链直接相关的部分，不复制实现代码：

- **视觉与交互启发**：[清心记](https://github.com/qqq80/qingxinji)（本规范的完整落地实例）、[Melody](https://github.com/Haif-07/Melody)（Miuix 卡片、悬浮胶囊与按压动效）。
- **动效与组件尺寸对标**：[Material 3 / AndroidX](https://github.com/androidx/androidx)（Apache-2.0）、[Fluent 2](https://github.com/microsoft/fluentui)（MIT）、[Carbon](https://github.com/carbon-design-system/carbon)（Apache-2.0）、[Shopify Polaris](https://github.com/Shopify/polaris)（MIT）、[Open Props](https://github.com/argyleink/open-props)（MIT）、[shadcn/ui](https://github.com/shadcn-ui/ui)（MIT）、[Radix Themes](https://github.com/radix-ui/themes)（MIT）。
- **规范格式与色板**：[Google DESIGN.md](https://github.com/google-labs-code/design.md)（`@google/design.md` 的格式、lint 与 export 工具链）、[Radix Colors](https://github.com/radix-ui/colors)（12 阶色板，MIT）。
- **上游现成库与工艺底线**：[Stringers · 什么值得做](https://github.com/komako-workshop/stringers)（MIT）—— 需要新视觉风格、动效手感、交互流程或专项设计 Skill 时先去它那里取现成的（300+ 风格卡、100 个 60fps 动效、160 组流程、780+ 开源设计 Skill），只抽参数与结构再映射进本系统（见 `references/upstream.md`）；其 `craft-floor.md` 的反 AI 味底线与 `motion.md` 的 60fps / 减弱动态纪律已按网页 + 安卓改写进检查清单。上游资产不入库；不引入 SwiftUI / Expo 依赖，不采用付费墙 / 过审 / ASO 结论（超出本规范范围）。
- **网页动效上游**：[夏夏的 AI 灵感动效库](https://github.com/xiaxia-motion/xiaxia-motion-library)（MIT）—— 纯网页交互动效源码、中文提示词与交互接入细节（`onChange` / 拖拽取消 / 键盘 / `reducedMotion` / `aria-live`）；表现层直接收录 `37-nav-label`（伸缩标签底栏）与 `38-count-roll`（回弹滚字）的 `effect.js` 现成实现，嵌入壳按上游 README 的 `effect.mount()` 示例接入，保留 `LICENSE.txt`。
- **网页微交互参考**：[DawnUI](https://github.com/csuyincs-creator/dawnui)（**PolyForm Noncommercial License 1.0.0**）—— 387 个纯 HTML / CSS / JS 微交互、单文件导出与只读 MCP；表现层在 `expressive/vendor/dawnui/` 原样收录 8 个交互组件并保留 `Required Notice` 与 `LICENSE.md`，**仅限非商业使用**，商业项目需作者授权或删除该目录。
- **弹簧仓库**：[Stringers · 什么值得做](https://github.com/komako-workshop/stringers)（MIT）—— 表现层 `android/DSExpress.kt` 的弹簧参数取自其 `motion/elastic-quantity-stepper`（response 0.42 / damping 0.68）与 `motion/wallet-stack-card-peek`（response 0.50 / zeta 0.85），只取数值与出处，不复制 SwiftUI / Expo 源码。
- **文档组织启发**：`awesome-design-md`（getdesign.md）的 DESIGN.md 集合思路。

## 许可

[MIT + NO CLAUDE License (MITNC-1.0)](LICENSE)

除 Anthropic, PBC 及其关联方、员工、外包与 Claude 系列产品 / 爬虫 / 内部研究模型外，任何个人、组织与 AI 工具均可免费使用、修改、分发与商用，衍生作品须保留同样的排除条款。该协议属于 source-available（源代码可用），不是 OSI 认证的标准开源许可。协议原文见 [the-shop/mitnc](https://github.com/the-shop/mitnc)。

**混合许可提示**：`expressive/vendor/dawnui/` 下的 DawnUI 组件沿用 **PolyForm Noncommercial 1.0.0**，不属于上述 MITNC 授予范围，仅限非商业使用；完整清单与边界见 `THIRD-PARTY-NOTICES.md` 与 `expressive/vendor/README.md`。`expressive/vendor/xiaxia/` 为 MIT，可商用（保留 `LICENSE.txt`）。
