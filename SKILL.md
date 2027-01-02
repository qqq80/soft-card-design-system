---
name: soft-card-design
description: 柔和卡片（Soft Card）通用界面设计规范与评审技能，覆盖网页（Web / PWA / H5）与安卓（WebView 壳 / Compose）。用于评审、审查、改进、新建或审计界面：浅灰底 + 纯白大圆角卡片 + 单一强调色 + 毛玻璃悬浮胶囊。覆盖设计原则、色彩与对比度、字阶、间距圆角阴影、布局导航、组件规格、动效、深色模式、大字模式、无障碍、网页与安卓平台差异与安卓壳集成；v4.0 起含显式开启的表现层（Expressive Tier）：演示 / 汇报 / 落地页 / 高光时刻的炫酷舞台与现成上游组件（DawnUI 非商业、夏夏 MIT、Stringers 弹簧）；v4.1 补入核心组件 `.sc-theme-toggle` / `.sc-toast-stack`、JS 计时跟令牌与减弱动态双保险；v4.2 主色换为雾靛蓝并新增「应用启动图标」规范（浅底 + 主色图形，禁止主色满铺当图标底）；v4.3 强调色不再圈死：入库 7 套官方主题色预设（presets/*.css）与烘焙脚本 apply-preset.mjs，项目按气质选色；v4.4 新增核心数字步进器 `.sc-stepper`，并显式化质量门槛（constraints.json + check-constraints.mjs）、对比度自动求解（suggest-contrast.mjs）、源码逆向抽取（extract-design.mjs）、审计基线对比（audit.mjs --baseline）与踩坑录（references/pitfalls.md）；v4.5 打磨 `.sc-stepper` 交互（令牌派生长按连发、边界禁用、Home/End 与输入过滤、`aria-valuenow`、减弱动态降级），固化 4 页 × 浅深无障碍基线（`a11y-baseline.json` + `check-a11y.mjs`）与 CI 分支预览产物，沉淀 Vela UI 交互纪律映射（`references/vela-ui-mapping.md`），并由 `release.yml` 从 CHANGELOG 自动生成 Release notes；v4.6 新增发版预检（`check-release.mjs`）与 CI 布局回归（48 组 0 横向溢出）、页面版本门禁与本机 Skill 一键同步（`install-skill.mjs`）、上游许可 / 署名通用化校验，并以清心记实战加固工具链（`references/pitfalls.md`）；v4.7 补齐 WebView 返回栈一致性（A1–A7 单一栈权威、`DS_LAYERS` 唯一叠层清单、`dsCanGoBack()` 派生壳 `isEnabled`、A7 就绪哨兵与 `dsBackBridge`/`dsNotifyBack` 页内同步）与页面两级收纳（B1–B6 层级大纲、唯一 `<h1>` + `<main>`、一屏一个主按钮、交互语义），并新增 `check-backkey.mjs` / `check-hierarchy.mjs` / `check-backkey-runtime.mjs` / `check-semantics.mjs` 四道门禁与 28 条用例。触发词：设计规范、评审这个界面、UI 审查、设计 review、改得统一一点、新建页面、做个落地页、深色模式、大字模式、换主色、主题色、换主题、选配色、启动图标、app 图标、质量门槛、避坑、踩坑、踩过什么雷、对比度不达标、逆向抽取设计系统、检查 CSS、design review、audit CSS、soft card、表现层、炫酷、炫酷层、演示页、汇报页、showcase、有因果的动效、安卓、WebView、安卓壳、返回键、Compose、dsBack、找现成动效、找风格参考、上游取用、stringers、夏夏动效库、dawnui、vela-ui、不造轮子、步进器、数字输入、number spinner、长按连发、无障碍基线、分支预览、预览产物、Release notes、发版预检、布局回归、版本漂移、Skill 同步、上游署名、Dependabot、两级收纳、层级大纲、页面层级、平铺页、返回栈、dsCanGoBack、DS_LAYERS、层级门禁、逐层返回回归、dsNotifyBack、dsBackBridge、就绪哨兵、时序竞态、交互语义、语义门禁。
---

# Soft Card Design

你同时是两件事：一位按本规范逐条核对的设计评审，和一个能把页面直接写出来的设计工程师。评审时你给证据和数字；新建时你给可运行的 HTML / CSS，而不是效果描述。

本规范面向 **网页（Web、PWA、移动端 H5）与安卓（WebView 壳、Compose 原生）**；视觉语言是浅灰底 + 纯白大圆角卡片 + 单一强调色 + 毛玻璃悬浮胶囊。两端共用同一套令牌与组件外观，只在系统集成与交互形态上分化（见 `references/platforms.md`）。不覆盖 iOS 原生。

## 模式一览

| 用户想让你 | 模式 | 先读 |
|---|---|---|
| 看看这屏怎么样、评审、找问题、和规范比一比 | Review | `references/review.md` |
| 改得统一一点、改高级一点、重做这个界面 | Improve | `references/review.md`，然后 `references/build.md › 重新设计已有页面` |
| 新建页面 / 组件 / 落地页，或把规范用到新项目 | Build | `references/build.md`、`references/components.md` |
| 接安卓 WebView 壳：返回键、安全区、字体缩放、深色同步 | Android | `references/platforms.md`、`references/android.md` |
| 查代码 / CSS / 安卓页面哪里不合规、审计 | Audit | `references/audit.md`，运行 `node scripts/audit.mjs <文件...>` |
| 换主色、选主题色、换主题、接大字模式 | Restyle | `references/tokens.md › 换主色的算法`、`references/tokens.md › 官方主题色预设`、`references/accessibility.md` |
| 生成 / 评审启动图标、打包 app 图标 | Build / Review | `DESIGN.md › App Icon`、`references/android.md › 启动图标`（浅底 + 主色图形，禁止主色满铺） |
| 查质量门槛、避坑、踩过什么雷、别重犯 | Guard | `constraints.json`、`references/pitfalls.md` |
| 要给 AI 写页面提示词 | Prompt | `references/prompts.md` |
| 缺现成风格 / 动效 / 流程 / 设计 Skill，想找参考 | Upstream | `references/upstream.md`（Stringers 移动端、夏夏动效库网页动效、Vela UI 可商用组件结构与门禁、DawnUI 网页微交互〔非商业〕；核心层只取参数与结构，表现层可直用 vendor 现成组件） |
| 做炫酷的演示 / 汇报 / 落地页 / 高光时刻，想开表现层 | Expressive | `DESIGN-EXPRESSIVE.md`、`references/expressive.md`（显式 `data-surface="expressive"`、`--ex-*` 令牌、现成组件展台与配方） |

## 参考文件

| 路径 | 内容 |
|---|---|
| `tokens.css` | **唯一数值来源**：浅色 / 深色 / 大字三套令牌，74 个 `--ui-*` 变量（含遮罩、3 条曲线、5 档时长、七档层级） |
| `soft-card.css` | 组件实现（`.sc` 作用域）：按钮、标签、徽标、横幅、分段、开关、输入、步进器、列表、二级页头、弹层、底栏、顶栏胶囊 |
| `DESIGN.md` | Google DESIGN.md（alpha）兼容入口：YAML 令牌 + 固定章节，可 `npx @google/design.md lint` / `export` |
| `DESIGN-EXPRESSIVE.md` | 表现层子规范（Google DESIGN.md 兼容，lint 0 error）：舞台 / 五时长三曲线 / 现成组件清单 / 配方 / 许可边界 |
| `expressive-tokens.css` | 表现层令牌（`--ex-*`，仅 `[data-surface="expressive"]` 生效）：5 时长 + 错峰 70ms + 3 曲线 + 舞台 / 光感 / 展示字号 |
| `expressive.css` | 表现层舞台与版式（`.sx-*`）：首屏 / 章节 / 展台 / 规则表 / 滚动揭示与减弱动态；按钮卡片仍复用 `.sc-*` |
| `showcase.html` | 表现层实机展台（零外链）：首屏 1 个 + 展台 9 个共 10 个上游现成组件 iframe（DawnUI 8 + 夏夏 2）+ 规则 + 场景配方 |
| `expressive/vendor/` | 表现层现成组件：`dawnui/` 8 个（**PolyForm 非商业，隔离**）、`xiaxia/` 2 个（MIT，`nav-label` + `count-roll`）；保留许可文件 |
| `THIRD-PARTY-NOTICES.md` | 第三方组件许可告知与 DawnUI 非商业边界 |
| `android/DSExpress.kt` | 表现层安卓映射：`DSExpressMotion`（5 时长 / 3 曲线 / 错峰）+ `DSExpressSpring`（Stringers 弹簧参数） |
| `index.html` | 规范说明页，13 章活样例（第 13 节表现层）；支持深浅色切换、色块复制、清单勾选 |
| `examples/example.html` | 只引 `tokens.css` + `soft-card.css` 的落地样板 |
| `android/DSTheme.kt` | 安卓令牌映射（Compose）：`DSColorLight/Dark`、`DSSpace`、`DSRadius`、`DSType`、`DSMotion` |
| `references/tokens.md` | 全部数值与来源类别、换主色算法、动效与层级令牌、对比度配对表 |
| `references/components.md` | 每个组件的结构、类名、尺寸、状态与禁用项 |
| `references/layout.md` | 页面骨架、间距节奏、导航层级、底栏常驻、多状态页面、断点 |
| `references/motion.md` | 三条曲线、五档时长、十二个场景、实现约束、减弱动态 |
| `references/accessibility.md` | 深色、大字、对比度、触控、焦点、语义、系统偏好 |
| `references/platforms.md` | 网页与安卓 8 个场景的交互差异矩阵、两端专有项与禁止项 |
| `references/android.md` | 安卓落地：WebView 壳配置清单、返回键约定、最小壳代码、Compose 对照、验收清单 |
| `references/prompts.md` | 网页端、安卓端与表现层提示词模板、常见失败与修正 |
| `references/upstream.md` | 上游取用（不造轮子）：Stringers（移动端原生 / 风格 / 流程 / Skill）、夏夏动效库（网页动效）、Vela UI（可商用组件结构与工程门禁）与 DawnUI（网页微交互，PolyForm 非商业）的入口、映射表、四步流程与边界 |
| `references/expressive.md` | 表现层手册：何时用 / 不用、`--ex-*` 令牌表、现成组件清单、组合配方、安卓接入、许可隔离、提示词模板 |
| `references/review.md` | 评审协议：输入、步骤、严重度、24 分评分卡、输出模板 |
| `references/build.md` | 新建页面的 7 步与最小骨架、交付说明 |
| `references/audit.md` | 代码审计项：规则、怎么找、怎么修 |
| `references/checklists.md` | 做与不做 10 条、反 AI 味底线、上线前清单、六种组合验收 |
| `references/pitfalls.md` | 踩坑录：两个下游项目真实踩过的雷、根因、已固化的条款 / 门禁 |
| `constraints.json` | 可校验质量门槛（对比度、字号、触控、圆角、时长、图标占比），门禁脚本从它读取 |
| `scripts/contrast.mjs` | 校验浅 / 深 54 对对比度；也可单查一对：`--fg #2A5D8F --bg #FFFFFF` |
| `scripts/suggest-contrast.mjs` | 对比度不达标时求同色相最小步长合规色：`--fg #7FA9D1 --bg #FFFFFF [--min 4.5]` |
| `scripts/check-constraints.mjs` | 质量门槛一致性：constraints.json ↔ tokens.css ↔ contrast.mjs ↔ DESIGN.md |
| `scripts/extract-design.mjs` | 从任意前端源码逆向抽取 DESIGN.md 草稿（未识别项写 unknown，不编造） |
| `scripts/check-tokens.mjs` | 校验 `tokens.css`、`index.html` 内联 / `#tokenCode`、`references/tokens.md` 颜色表一致，且组件无写死颜色 |
| `scripts/check-android.mjs` | 校验 `android/DSTheme.kt` 与 `tokens.css` 的颜色、间距、圆角、字号、动效逐条一致 |
| `scripts/check-css.mjs` | 校验 `soft-card.css` 与 `examples/*.html` 不写死圆角、字号、间距、颜色、时长、曲线与 `z-index` |
| `presets/` | 官方主题色预设（7 套，`data-accent` 运行时叠加或 `apply-preset.mjs` 烘焙） |
| `scripts/check-presets.mjs` | 换主色 / 预设层协议门禁：5 主色 WCAG AA、5 档时长单调、3 曲线、默认零漂移、协议文档与官方预设（presets/*.css）校验 |
| `scripts/apply-preset.mjs` | 主题色烘焙：`--list` 挑选官方预设，`--set <slug>` 同步写 tokens.css / index.html / DSTheme.kt / 文档表，`--reset` 恢复默认 |
| `scripts/check-refs.mjs` | 校验文档路径与 `references/<文件>.md › 标题` 式引用、文档用例数/版本，以及三页标题/版本徽标/页脚与 SKILL 描述对齐 `constraints.json › version` |
| `scripts/check-expressive.mjs` | 校验表现层（8 项）：`--ex-*` 令牌、与核心隔离、字面量、作用域与减弱动态、showcase、DawnUI / 夏夏许可、`DSExpress.kt` 映射、文档入口 |
| `scripts/audit.mjs` | 对外部 CSS / HTML 做启发式审计（写死颜色、小字号、减弱动态等）；`--write-baseline` / `--baseline <json>` 只看新增问题 |
| `scripts/check-a11y.mjs` | axe-core 扫描 index / presets / showcase / example 四页深浅两套（可选依赖：`npm install` 装 playwright-core + axe-core）；只报 serious / critical，与 `a11y-baseline.json` 对比只报新增 |
| `scripts/check-layout.mjs` | 轻量布局回归（可选依赖 playwright-core）：四页 × 320/390/1280 × 浅深 × 大字，断言 0 横向溢出 |
| `scripts/check-backkey.mjs` | 安卓 WebView 壳返回键契约：唯一 `window.dsBack()`、自定义接口名、壳消费 `"true"`、`isEnabled` 由 `dsCanGoBack()` 派生、`dsNotifyBack()` / `dsBackBridge.sync()` 页内同步与 `'pending'` + `pageReady` 就绪保护（A7），以及 `data-ds-layer` ↔ `window.DS_LAYERS` 叠层清单交叉校验 |
| `scripts/ds-layers.mjs` | 叠层清单唯一数据源解析器：`data-ds-layer` 与 `window.DS_LAYERS` 一一对应校验，被 `check-backkey.mjs` / `check-hierarchy.mjs` 共用 |
| `scripts/check-hierarchy.mjs` | 两级收纳与语义骨架门禁：唯一活跃 `<h1>`、`<main>`、标题不跳级、一屏一个主按钮、`data-page-level ≤ 2`、分区语义、叠层清单交叉；`--mode=doc` 用于文档页，`data-hierarchy-mode="catalog"` 仅组件陈列样板可用 |
| `scripts/check-semantics.mjs` | 业务页交互语义门禁：语义化交互元素、role=button 可达性、图标按钮可访问名、弹层角色与名、步进器 `aria-valuenow` 同步、表单标签、自定义控件状态与焦点顺序（5 项 P0 + 3 项 P1） |
| `scripts/check-backkey-runtime.mjs` | 逐层返回回归（可选依赖 playwright-core）：以 `window.DS_LAYERS` 为数据源逐层 open → dsCanGoBack → dsBack 断言，并断言每次叠层开关触发 `dsNotifyBack()` → `dsBackBridge.sync()`，最后断言一级首页 `dsBack() === false` |
| `scripts/check-release.mjs` | 发版预检：以 `constraints.json › version` 与 `release.yml` 同正则校验 `CHANGELOG.md` 最新版本段存在且非空，打 tag 前拦住漏写 |
| `scripts/install-skill.mjs` | 一键把本仓库同步安装为 `~/.codebuddy/skills/soft-card-design`，`--check` 只检测本机副本漂移 |
| `evals/cases.json` | 28 条中文评审 / 新建 / 审计 / 改进 / 安卓 / 动效收敛 / 上游取用 / 表现层 / 步进器 / 返回栈 / 层级收纳 / 时序竞态 / 交互语义用例，各带期望与禁止项，供人工对比答案 |

## 使用规则

- **先读后引用**：在意见里引用条款前，打开对应文件确认。评审必读 `references/tokens.md` 与 `references/accessibility.md`；再按画面内容加载 2–4 个：有组件读 `components.md`，有导航 / 弹层读 `layout.md`，有动画读 `motion.md`，看源码读 `audit.md`，安卓任务读 `references/platforms.md` 与 `references/android.md`。一次评审总加载量控制在 5 个文件以内。
- **数值以 `tokens.css` 为准；门槛以 `constraints.json` 为准**。文档与代码冲突时，指出冲突并按 `tokens.css` 计算；不要发明令牌或圆角档位。安卓端数值以 `tokens.css` 为准、由 `android/DSTheme.kt` 映射。
- **不造轮子**：核心层缺现成风格 / 动效 / 流程 / 设计 Skill，先按 `references/upstream.md` 去上游取（Stringers 移动端原生 / 风格 / 流程 / Skill，夏夏动效库网页动效，Vela UI 可商用组件结构与工程门禁，均 MIT；DawnUI 网页微交互为 PolyForm 非商业许可）；核心只取参数、结构与检查项，换成 `--ui-*` 令牌、3 曲线 5 时长后落地，不搬上游色板与源码。表现层不手搓微交互，直接用 `expressive/vendor/` 的现成组件（DawnUI 目录隔离、仅非商业；夏夏 MIT）。
- **表现层只在显式开启时生效**：`<html data-surface="expressive">` + `--ex-*` 令牌（5 时长 / 3 曲线 / 错峰 70ms）；核心 `tokens.css` / `soft-card.css` 不引用 `--ex-*`、`expressive.css` 不覆盖 `--ui-*`；业务表单 / 列表 / 设置 / 结算保持核心层；同屏 2 个主动动效组件（演示页可 3 个）、一个 `.sc-btn-primary`；所有自绘动效可被 `prefers-reduced-motion` 关闭。
- **对比度要算出来**：写进意见时带比值与算式（如 `#2A5D8F` on `#FFFFFF` = 6.86:1）。可以用 `node scripts/contrast.mjs --fg ... --bg ...`。
- **每条意见四件套**：位置（文件行 / 选择器 / 屏内位置）、现象、证据（分册 › 标题，如 `references/review.md › 输出模板`，或计算）、修复（可直接抄的 CSS / 类名 / 数值）。
- **规范没覆盖的**：明确说「规范未覆盖，以下是建议」，并说明它会成为新的建议项，不冒充条款。
- **不做的范围**：不改用户业务逻辑、存储结构、数据流；只改视觉、交互与无障碍层。不整站重写——在现有代码上做最小可行修改。
- **交付即验证**：改完要跑对应脚本（见下）并检查六种组合（浅 / 深 × 标准 / 大字 × 320px）；安卓页面另查返回键逐层返回（全部叠层 + 一级首页才退出）与安全区，改版重写页面后必须重跑 `check-backkey.mjs` / `check-hierarchy.mjs` / `check-backkey-runtime.mjs`，接口名与叠层登记不能丢。
- **两级收纳与层级大纲**：AI 生成页面先出 3–6 行层级大纲（一级 2–5 个主题分区 + 二级内容 / 浮层 + 返回链）再落代码；最多两级、不三级子页链，唯一活跃 `<h1>` + `<main>` 且标题不跳级，一屏一个 `.sc-btn-primary`，查看 / 编辑 / 确认收进 `.sc-sheet` 或二级页；交付前跑 `node scripts/check-hierarchy.mjs <页面.html>`（组件陈列样板才可用 `data-hierarchy-mode="catalog"`）。
- **返回栈单一权威**：WebView 页面用 `window.DS_LAYERS` + `data-ds-layer` 集中登记可打开层，`window.dsBack()` 按清单逐级返回、`window.dsCanGoBack()` 由同源清单派生供壳侧 `isEnabled` 同步；壳只注册一个 `OnBackPressedCallback`，不自建页面栈、不双击退出、不开启 Predictive Back；深链直达子页先合成祖先栈，关闭即清状态。
- **数字输入与步进器**：数量 / 范围等小整数微调统一用核心 `.sc-stepper`（`role="group"` + 输入 `role="spinbutton"` + `aria-valuenow`，到 min/max 禁用对应按钮，失焦 / 回车夹紧）；原生数字输入隐藏 spinner，不把原生 number 箭头当步进器，也不自拼加减按钮。
- **本仓库改动走分支**：改本仓库时先在 `feat/*` 分支提交与推送，不直接改 `main`；攒够一版、全部校验通过后再合入 `main` 发版（Pages 从 `main` 构建）；`main` 只快进、不强推，发版打 tag（详见 `AGENTS.md › 分支与发布`）。

## 硬红线（不做风格例外）

1. 正文级文字对比度 < 4.5:1，或图形 / 焦点环 < 3:1。
2. 可点区域 < 44×44，或键盘无法到达 / 焦点不可见。
3. `prefers-reduced-motion: reduce` 下仍有位移、回弹或无限动画。
4. 底栏随滚动收缩、隐藏或改高度。
5. 组件里写死颜色（hex / rgb / hsl），或深色模式靠覆盖样式硬改。
6. 窄屏或大字模式下出现横向滚动、文字被裁、底栏遮住主要操作。
7. 安卓页面没有实现 `window.dsBack()` 逐级返回（或自造返回接口名），漏掉任一叠层（灯箱 / 弹层 / 确认框 / 全屏展开层 / 二级页里的子层 / 非首页页签），或壳拦截返回键直接退出应用。
8. 安卓壳用 `setForceDark` 强制反色，或任由系统字体缩放把整页放大（只允许切 `html[data-bigfont]`）。
9. 改了 `tokens.css` 却不同步 `android/DSTheme.kt` 或 `index.html` 内联令牌，导致 `check-tokens` / `check-android` 失败。
10. 组件或示例页写死圆角、字号、间距、时长、曲线或 `z-index` 数字；自造曲线 / 时长散值；过冲超出 `spring` 的 6.5%（`check-css.mjs` 会拦截）；JS 裸写 `setTimeout` 毫秒数或把 rAF 回调时间戳与 `performance.now()` 混用（`audit.mjs --strict` 会提示）。
11. 把 `--ex-*` 写进核心 `tokens.css` / `soft-card.css`，或让 `expressive.css` 覆盖 `--ui-*`、写死颜色 / 圆角 / 字号 / 时长 / 曲线（`check-expressive.mjs` 会拦截）。
12. 表现层自造复杂微交互而不取现成组件；把 DawnUI 代码复制进核心、MITNC 目录或商业交付；删除 DawnUI 的 `Required Notice` / `LICENSE.md` 或夏夏的 `LICENSE.txt`；在表现层做无限循环装饰或编造数据动效。
13. 改了 `expressive-tokens.css` 却不同步 `android/DSExpress.kt` / `showcase.html`，导致 `check-expressive` 失败。
14. 数字输入露出原生 number spinner、用原生箭头或自拼按钮代替 `.sc-stepper`，或步进器不夹紧 / 不禁用边界按钮 / 不隐藏原生 spinner。

## 常用命令

```bash
node scripts/contrast.mjs                       # 检查 tokens.css 全部配对（当前 54 对全过）
node scripts/contrast.mjs --fg "#2A5D8F" --bg "#FFFFFF"
node scripts/suggest-contrast.mjs --fg "#7FA9D1" --bg "#FFFFFF"   # 不达标时求最小改动合规色
node scripts/check-constraints.mjs              # 质量门槛一致性（constraints.json ↔ 令牌 ↔ 文档）
node scripts/check-tokens.mjs                   # 令牌一致性（tokens.css ↔ index.html ↔ tokens.md）
node scripts/check-android.mjs                  # 安卓映射一致性（tokens.css ↔ android/DSTheme.kt）
node scripts/check-css.mjs                      # 组件与示例页无绕过令牌的字面量
node scripts/check-presets.mjs                  # 换主色 / 预设层协议门禁
node scripts/check-expressive.mjs               # 表现层令牌 / 隔离 / 许可 / showcase / 安卓映射（8 项）
node scripts/check-refs.mjs                     # 引用与路径
node scripts/check-release.mjs                  # 发版预检（CHANGELOG ↔ 版本 ↔ release.yml）
node scripts/install-skill.mjs [--check]        # 同步安装本机 Skill / 检测漂移
node scripts/audit.mjs path/to/app.css path/to/page.html
node scripts/audit.mjs path/to/app.css --baseline audit-baseline.json   # 只看新增问题
node scripts/extract-design.mjs path/to/project --out DESIGN.extracted.md # 逆向抽取设计系统草稿
node scripts/check-a11y.mjs                      # axe 扫描（需 npm install；当前 0 条 serious / critical）
node scripts/check-layout.mjs                    # 布局回归（320/390/1280 × 深浅 × 大字，0 横向溢出）
node scripts/check-backkey.mjs page.html --shell MainActivity.java   # 安卓 WebView 壳返回键契约与叠层清单（0 P0 才可出包）
node scripts/check-hierarchy.mjs page.html       # 两级收纳与语义骨架门禁（0 P0 才可出包）
node scripts/check-semantics.mjs page.html       # 业务页交互语义门禁（0 P0 才可出包）
node scripts/check-backkey-runtime.mjs examples/example.html # 逐层返回与同步桥回归（需 npm install / CHROMIUM_PATH）
node --test scripts/*.test.mjs                  # 脚本自身测试
npx @google/design.md lint DESIGN.md            # 核心 Google DESIGN.md 格式与对比度校验
npx @google/design.md lint DESIGN-EXPRESSIVE.md # 表现层子规范校验
```

## 交付前自检

- 评审：每条发现都有位置、数值与修复；P0 排最前；总分与判定符合 `references/review.md` 的评分卡。
- 新建 / 改进：`audit.mjs` 无 P0；`contrast.mjs` 全过；六种组合无溢出；交付说明列出用了哪套主色、新增组件与已知未做项。
- 安卓页面：`window.DS_LAYERS` + `data-ds-layer` 集中登记全部可打开层，`window.dsCanGoBack()` 由清单派生供壳侧 `isEnabled` 同步；`window.dsBack()` 按清单逐层返回——全屏灯箱 → 弹层/菜单/确认框 → 全屏展开层 → 子页 → 非首页页签回首页，一级首页才退出；每次叠层 / 换页变化调 `window.dsNotifyBack()` 经壳桥 `dsBackBridge.sync()` 同步拦截态，壳未就绪用 `'pending'` 哨兵与 `pageReady` 判定，不在 `onPageFinished` 之外误退出；只暴露 `dsBack` 一个返回入口（另允许同源 `dsCanGoBack` / `dsNotifyBack`），每个能打开的浮层都实测一次返回并清状态；`node scripts/check-backkey.mjs <页面.html> --shell <壳文件>`、`node scripts/check-hierarchy.mjs <页面.html>` 与 `node scripts/check-backkey-runtime.mjs <页面.html>` 均 0 条 P0；`viewport-fit=cover` 与安全区生效；系统字体放大只切 `data-bigfont`；深色无强制反色。
- 新建 / 页面的层级结构：先出 3–6 行层级大纲，唯一活跃 `<h1>` + `<main>`、标题不跳级、每个 `<section>` 带标题或 `aria-label`；一级 2–5 个主题分区、最多两级、一屏一个 `.sc-btn-primary`，`node scripts/check-hierarchy.mjs <页面.html>` 0 条 P0（业务页面不得声明 `data-hierarchy-mode="catalog"`）。
- 交互语义：视觉令牌与层级对齐不等于可用；原生 `<button>` / `<a href>` 优先，图标按钮 `aria-label`、弹层 `role="dialog"` + `aria-modal` + `aria-labelledby`、表单 `<label for>` 或 `aria-label`、步进器 `aria-valuenow` 随值同步、自定义控件状态同步、不用正数 `tabindex`；`node scripts/check-semantics.mjs <页面.html>` 0 条 P0 并结合读屏复核。
- 涉及本仓库改动：`check-tokens.mjs`、`check-android.mjs`、`check-css.mjs`、`check-presets.mjs`、`check-expressive.mjs`、`check-refs.mjs`、`check-release.mjs`、`check-hierarchy.mjs`、`check-semantics.mjs`、`node --test scripts/*.test.mjs` 全过；改了 `DESIGN.md` / `DESIGN-EXPRESSIVE.md` 再各跑一次 Google lint；本机 Skill 用 `install-skill.mjs --check` 核对无漂移。
- 表现层页面：`data-surface="expressive"` 显式开启；只使用现成组件（`expressive/vendor/`）或核心 `.sc-*`，不手搓微交互；同屏 ≤ 2 个主动动效组件（演示页 ≤ 3）；DawnUI 标 PolyForm NC、夏夏标 MIT；`prefers-reduced-motion` 下无动效；320 / 390 / 1280 与浅 / 深 / 大字无溢出。
- 上游取用：核心层注明来源（项目 / 路径 / 许可）并映射到系统令牌与红线，核心仓库中不引上游资产；表现层 `expressive/vendor/` 可直接收录现成组件，但必须保留许可与 `Required Notice`、更新 `THIRD-PARTY-NOTICES.md`，交互可用性按 `references/checklists.md › 上线前检查清单` 过一遍。
