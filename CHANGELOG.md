# 更新日志

完整版本记录。日常改动走分支，攒够一版合入 `main` 并打 tag 发版（规则见 `AGENTS.md › 分支与发布`）。

## v4.7（2027-01）· WebView 返回栈一致性、两级收纳与交互语义门禁

> 汇总 v4.6 之后合入 `main` 的改动（PR #11 与 WebView 时序 / 交互语义分支），按攒版节奏集中发版；仍不出 APK、不打包 zip，Release notes 由 `.github/workflows/release.yml` 从本段自动生成。

- **返回栈唯一真相（A1–A6）**：`references/android.md` 新增「返回键约定」——`window.DS_LAYERS` + `data-ds-layer` 是返回顺序唯一真相，`window.dsCanGoBack()` 派生壳 `backCallback.isEnabled`，`window.dsBack()` 是唯一返回入口且只 `"true"` 消费；深链 / 通知直达子页先合成首页与祖先栈、出栈清状态（焦点 / 滚动锁 / 一次性结果）、进程重建回固定起始页；禁止自造返回接口名（`__yuejiBack`、`qxBack` 等），并给出最小壳代码与样板；
- **就绪与同步时序（A7）**：壳用 `pageReady` 标记 `onPageFinished`，回调缺省改 `'pending'` 哨兵——只 `"true"` 消费、`"false"` 且 `pageReady` 才 `finish()`，脚本未就绪不再被误判成首页；壳经 `addJavascriptInterface` 暴露唯一桥 `dsBackBridge.sync()`，页面每次叠层开关 / 切页 / 页内跳转后调 `window.dsNotifyBack()`，`onPageFinished` 只做首次同步；
- **两级收纳与语义骨架（B1–B5）**：`DESIGN.md` 新增「两级收纳与语义骨架」与 Don't 33–35——生成前先出 3–6 行层级大纲，一级 2–5 个主题分区、最多两级（二级收进 `.sc-sheet` / 二级页），唯一活跃 `<h1>` + `<main>`、标题不跳级、一屏一个 `.sc-btn-primary`；隐藏视图退出语义树，DOM 顺序与视觉阅读顺序一致；AI Prompt 模板同步；
- **交互语义红线（B6 / Don't 36）**：`DESIGN.md` 与 `references/accessibility.md` 补语义条款——原生 `<button>` / `<a href>` 优先、禁 `<div onclick>` 与无 `href` 伪链接，图标按钮带 `aria-label`，弹层 `role="dialog"` + `aria-modal="true"` + `aria-labelledby`，表单 `<label for>` 或 `aria-label`（仅 placeholder 不算），`role="tab"` / `role="switch"` 状态同步，步进器 `role="spinbutton"` 与 `aria-valuenow` 随值同步，禁正数 `tabindex`；
- **四道新门禁**：新增 `scripts/ds-layers.mjs`（叠层清单唯一数据源）、`check-backkey.mjs`（漏登记 / 幽灵叠层 / 自定义接口 / A7 就绪与同步）、`check-hierarchy.mjs`（两级收纳与语义骨架）、`check-backkey-runtime.mjs`（无头浏览器逐层返回与同步桥计数断言）、`check-semantics.mjs`（语义化交互元素 / 控件可达性 / 弹层角色与名 / 步进器语义为 P0，表单标签 / 控件状态 / 焦点顺序 / 语义树冲突 / 数值同步为 P1），全部接入 `gate.yml`，样板 `examples/example.html` 0 条提示；
- **用例与踩坑录**：`evals/cases.json` 24 → 28 条（`version: 11`，门槛 25），新增第 25–28 条（返回栈同步、两级收纳、时序竞态、交互语义）；`references/pitfalls.md` 新增「页面栈与层级结构层」四条真实雷（双栈失步、平铺无层级、时序竞态、语义剥空）；
- **验证**：11 项脚本门禁、103/103 单测、两份 Google DESIGN.md lint 0 error、样板 audit / backkey / hierarchy / semantics 0 条提示、axe 4 页 × 浅深 0 条 serious/critical、48 组布局 0 横向溢出、逐层返回与同步桥回归 0 失败。

## v4.6（2027-01）· 发版预检、布局回归与工具链实战加固

> 汇总 v4.5 之后合入 `main` 的改动（PR #4～#6），按攒版节奏集中发版；仍不出 APK、不打包 zip，Release notes 由 `.github/workflows/release.yml` 从本段自动生成。

- **Release 自动化与发版预检**：`release.yml` 按 `v*` tag 从 `CHANGELOG.md` 提取版本段落，幂等创建 / 更新 Release notes（0 assets）；新增 `scripts/check-release.mjs` 纳入 gate，校验 CHANGELOG 最新段与 `constraints.json › version` 对齐且可被 `release.yml` 正则命中，并收紧版本号边界以避免 `v4.5.1` 误命中 `v4.5.10`；
- **版本漂移门禁**：`presets.html` 旧版本标注同步至当前版本；`check-refs.mjs` 新增第 7 项，以 `constraints.json › version` 为唯一来源核对三张主页面 `<title>` / 版本徽标 / 页脚与 `SKILL.md` description；`DESIGN.md` 与 `constraints.json` 升 `4.6.0`，页面与 SKILL 同步 `v4.6`；
- **工具链实战加固（清心记）**：跑通 `extract-design.mjs` → `audit.mjs --baseline` → `suggest-contrast.mjs` 全链路，实测修复长 `font-family` 被 60 字符硬截断（改 140 + 超长省略号、表格值转义 `|`）与 `<meta name="theme-color">` 被误报写死颜色并给出不可用的 `var()` 建议（换行白名单），补单测；5 条实战经验回补 `references/pitfalls.md › 工具链实战层`；`audit.test.mjs` CLI 用例不再依赖 cwd；
- **上游许可与署名校验**：从 `archive/v4.3-expressive` 通用化拆取 `checkVendorAttribution()`，自动覆盖夏夏逐组件 MIT 文件头、Uiverse 原作者署名与 MIT 标注及第三方声明登记，不绑定组件清单、不搬 54 件 vendor；iframe `src` 兼容查询与片段；
- **CI 门禁与分支保护**：新增 `scripts/check-layout.mjs`（4 页 × 320/390/1280 × 浅深 × 大字 = 48 组，断言 0 横向溢出）纳入 `a11y` job；`main` 保护开启 `enforce_admins` 与必需检查 `gate` + `a11y`（`strict: true`）；新增 `.github/dependabot.yml`（npm + actions 每周）并启用漏洞告警；逐条核实后清理 6 条已合入 / 归档的旧 `feat/*` 分支；
- **本机 Skill 与汇报资产**：新增 `scripts/install-skill.mjs`（`--target` / `--check`，校验 SKILL 描述版本）将本机 Skill 一键同步至 102 文件、0 漂移；一页验收汇报资产化为 `reports/v4.5.1-acceptance.html` 并随预览产物上传、由 Pages 发布；只读盘点 5 个下游项目生成规范健康度与迁移清单（未改动下游仓库）；
- **验证**：9 项脚本门禁、66/66 单测、两份 Google DESIGN.md lint 0 error、样板 audit / backkey 0 P0、axe 4 页 × 浅深 0 条 serious/critical、48 组布局 0 溢出。

## v4.5（2027-01）· 步进器交互打磨

- **手感升级**：`.sc-step-btn` 补悬停 `shadow-md` 与按压 `scale(.94)` 内凹描边；数值变化（含点到底界无变化点击）触发 `0.20s spring` 轻弹（过冲 3% ≤ 6.5%），减弱动态下自动关闭；
- **长按连发**：按住 `--ui-dur-enter`（0.50s）后开始连发，前 5 次 `--ui-dur-fast`（0.20s）、之后加速到 `--ui-dur-press`（0.10s）；到上下限、指针移出、取消或失焦即停，连发后的松手不额外跳步；等待与间隔全部从 `--ui-dur-*` 派生，不裸写毫秒数（取代 v4.4「不做长按连发」条款）；
- **禁用态与键盘**：禁用按钮去浮起阴影、底改 `surface-muted`、补一圈 `line` 静态描边（不再只靠透明度）；补 `Home` / `End` 直达上下限与输入即时过滤非数字；`inputmode="numeric"` 弹数字键盘；
- **上游借鉴与同步**：交互状态顺序与 a11y 纪律参考同作者 Vela UI `like-button` / `slider-range` / `pin-input`（MIT），不搬 `--v-*` 数值与色板；`index.html` 第 06 节与 `examples/example.html` 的 `initStepper` 同步，`DESIGN.md` 升 `4.5.0`，`references/{components,accessibility,checklists,android,upstream}.md`、`evals/cases.json` 第 24 条同步；
- **质量门槛与 CI**：`constraints.json` 升 `4.5.0`，`gate.yml` 纳入 `check-constraints.mjs`、可选无障碍扫描与分支预览产物上传；`references/vela-ui-mapping.md` 沉淀 Vela UI → 柔卡令牌映射示例。

## v4.4（2027-01）· 核心数字步进器 + 质量门槛与工具链

### 核心数字步进器

- **新增 `.sc-stepper`**：48 高胶囊槽（`surface-muted`、内边距 4、间隙 4）+ 两个 `.sc-step-btn`（40×40 圆形、`surface` 底 + `primary-strong` 线性图标、`shadow-sm`、`::before` 透明热区补到 44）+ `.sc-step-input`（48×40、15px / 700 等宽数字居中）；按压 `scale(.95)` 0.10s standard、松手 0.40s spring 回弹，不新增令牌，全部复用 `--ui-*`；
- **隐藏原生 number spinner**：`.sc-input[type="number"]` 与 `.sc-step-input` 统一 `appearance: textfield` + 隐藏 `::-webkit-inner/outer-spin-button`；不再用浏览器默认上下箭头或自拼加减按钮当步进器；
- **交互与无障碍**：`role="group"` + 输入 `role="spinbutton"` 与 `aria-valuemin/max/now`（随值同步），按钮各带 `aria-label`；支持 ↑↓ ±step、PageUp/PageDown ±10 step、直接输入与失焦 / 回车夹紧到 `[min, max]`，到上下限对应按钮 `disabled`；不做长按连发；
- **示例、文档与用例**：`index.html` 第 06 节与 `examples/example.html` 加入可交互步进器（`initStepper`）；`DESIGN.md` 升 `4.4.0`（新增 `stepper` YAML 组件与 Do / Don't），`references/components.md`、`accessibility.md`、`checklists.md`、`prompts.md`、`build.md`、`review.md`、README / SKILL / AGENTS 同步；`evals/cases.json` 23 → 24 条（`version: 9`）；核心只做增量，不改表现层与主题预设。

### 质量门槛与工具链

- **质量门槛显式化**：新增根目录 `constraints.json`（对比度 4.5 / 3、最小字号 12、触控 44、圆角四档、五档时长、图标占比 60–70%）；`contrast.mjs` 与 `audit.mjs` 改为从它读取阈值，新增 `check-constraints.mjs`（11 项）校验门槛 ↔ `tokens.css` ↔ 脚本 ↔ `DESIGN.md` 不漂移；
- **对比度自动求解**：`scripts/suggest-contrast.mjs` 保持色相与饱和度，沿 HSL 明度轴求跨过下限的最小步长合规色（`--fg` / `--bg` / `--min` / `--json`），不再靠手调；
- **逆向抽取**：`scripts/extract-design.mjs <项目目录>` 只读源码（不构建 / 不联网）抽出颜色、CSS 变量、字体、字阶、圆角、动效时长、断点，产出 DESIGN.md 草稿；查不到的项写「未识别（unknown）」不编造，末尾附柔卡令牌映射建议；
- **审计基线**：`audit.mjs` 新增 `--write-baseline <json>` 与 `--baseline <json>`，按指纹计数对比——存量问题不再让退出码翻红，只报新增，并统计已消除条数；
- **文档**：新增 `references/pitfalls.md` 踩坑录（规范 / 令牌 / 组件 / 文档四层，18 条真实雷：启动图标满铺、预设属性名冲突、烘焙深浅串写、史实误替换、错峰基线、emoji 方框…）；`DESIGN.md` 补 Atmosphere 语义描述；`references/motion.md` 新增减弱动态分三档（Tier 1 移 / Tier 2 缩 / Tier 3 留）；`references/tokens.md` 补控件属性命名空间规则；
- **无障碍扫描**：新增可选脚本 `scripts/check-a11y.mjs`（playwright-core + axe-core，`npm install` 后可用）——index / presets / showcase / example 四页 × 浅深两套，用减弱动态模式扫描（避免动画中途半透明被判对比度不足），只报 serious / critical 并支持 `a11y-baseline.json` 基线；当前实际 0 条；
- **版本**：`README` / `index.html` / `showcase.html` v4.4，`DESIGN.md` / `constraints.json` `4.4.0`。

## v4.3（2027-01）· 强调色不再圈死

- **强调色不再圈死**：v4.2 把主色换成雾靛蓝解决了「默认太丑」，但规范仍然只有一个默认值；v4.3 参照 REX-Player 的种子色思路（只定种子、色板由门禁保证），把默认值降级为「预设之一」，入库 **7 套官方主题色预设** `presets/{emerald,terracotta,violet,rose,ocean,slate,moss}.css`——每套只覆盖主色系 12 键（5 主色 + focus + heat-0..4）的浅 / 深两套值，全部预校验 WCAG AA；
- **两种接入方式**：产品内多主题用运行时叠加（`presets/<slug>.css` + `<html data-accent="<slug>">`，`data-theme="dark"` 自动切深色值）；单文件 HTML / WebView 壳用 `node scripts/apply-preset.mjs --set <slug>` 静态烘焙（同步写 `tokens.css`、`index.html`、`android/DSTheme.kt` 与文档颜色表，`--reset` 恢复默认），烘焙后全部门禁保持全绿；
- **门禁升级**：`check-presets.mjs` 4 → 5 项，新增「官方预设键合规 + 浅深齐备 + WCAG AA」自动校验（覆盖非主色系键会被拦下）；`references/tokens.md` 新增「官方主题色预设」节（选型表 + 接入方式），`SKILL.md` 加路由与触发词「主题色 / 换主题 / 选配色」；
- **可视化预览**：新增 `presets.html`（点击色卡实时换色，含实机组件与深浅模式），在线地址 [presets.html](https://qqq80.github.io/soft-card-design-system/presets.html)；
- **版本**：`README` / `index.html` / `showcase.html` v4.3，`DESIGN.md` `4.3.0`。

## v4.2（2027-01）· 雾靛蓝主色 + 应用启动图标规范

- **主色换为雾靛蓝**：`primary #3E7CB1` / `primary-strong #2A5D8F` / `primary-2 #7FA9D1` / `primary-soft #E3EDF6`，深色 `#8CBCDF` 一系；`--ui-heat-0..4`、`--ui-focus`、`android/DSTheme.kt`、`index.html`（含 `#tokenCode` 零漂移）与全部文档示例同步替换；54 对对比度全部重算通过（如 `primary-strong`/`surface` 6.86:1、`on-primary`/`primary-strong` 6.86:1），金色 / 警示 / 信息等语义色不变；
- **新增「应用启动图标」规范**（`DESIGN.md › App Icon`）：启动图标不是 UI 的一角，**禁止 `primary` 满铺当底色**——一律「中性浅底（`--ui-bg` / `--ui-bg-soft`）+ `primary-strong` 单色图形」，可选「卡上卡」层次；Android adaptive icon（background / foreground / monochrome、day-night 两套）与 PWA maskable（图形 60–70%）给出具体配方；`references/android.md` 新增落地表与验收项、`references/platforms.md` 补 PWA 条目、`SKILL.md` 加路由与触发词；
- **版本**：`README` / `index.html` / `showcase.html` v4.2，`DESIGN.md` `4.2.0`。

## v4.1（2027-01）

- **新增两个核心组件**：按 `--ui-*` 令牌与柔和卡片视觉语言重写 `.sc-theme-toggle`（48×28 日月图标旋转、`role="switch"`、`--ui-dur-slow` spring 位移）与 `.sc-toast-stack` / `.sc-toast`（底部居中、最多 3 条、旧项下沉变淡、`aria-live` 播报、无线性进度条）；同步 `index.html` 第 06 节活样例、`examples/example.html`、`references/components.md` 与组件对照表；
- **接入 Vela UI 上游**：登记 [Vela UI](https://github.com/qqq80/vela-ui)（MIT 可商用，同作者自产上游）到 `references/upstream.md`、致谢与 `THIRD-PARTY-NOTICES.md`；只借组件结构、交互状态顺序与工程纪律，不搬 `--v-*` 令牌、电光青柠色板与霓虹 / WebGL 场景动效；
- **JS 计时与 WebView 时钟硬规则**：`references/motion.md`、`android.md`、`checklists.md` 补入「JS 等待时长读 `--ui-dur-*` 或由 `transitionend` 驱动」「补间统一用 `performance.now()`，不与 rAF 回调时间戳混用（安卓 WebView 时钟起点分叉会让动画停不下来）」；`scripts/audit.mjs` 新增两条 P1 检查与自测；
- **减弱动态双保险与 kill-switch**：令牌层兜底之外，独立组件 / 单文件 HTML 保留显式 `@media (prefers-reduced-motion: reduce)` 守卫，JS 补间前查媒体查询；`soft-card.css` 与 `index.html` 同步支持 `html[data-motion="reduce"]` 手动开关；
- **主题预设层协议与门禁**：`references/tokens.md` 沉淀正交覆盖协议（颜色 × 强调色 × 动效、默认零漂移、WCAG AA、时长单调、reduced-motion 收敛），新增 `scripts/check-presets.mjs`（4 项）与自测；
- **版本与用例**：`README` / `index.html` / `showcase.html` v4.1，`DESIGN.md` `4.1.0`；`evals/cases.json` 20 → 23 条（`version: 8`）。

## v4.0（2027-01）· 表现层双轨

- **双轨子规范**：核心柔和卡片层（`tokens.css` / `soft-card.css` / `DESIGN.md`）零改动；新增表现层 `expressive-tokens.css`（`--ex-*` 独立命名空间：5 时长 + 错峰 70ms + 3 曲线 + 舞台 / 光感 / 展示字号）与 `expressive.css`（`.sx-*` 舞台 / 章节 / 展台 / 滚动揭示），只在 `<html data-surface="expressive">` 显式启用；核心样式不引用 `--ex-*`；
- **用现成组件，不手搓**：新增 `expressive/vendor/`，直接收录上游现成实现——DawnUI 8 个交互组件（`glass-metrics`、`pop-up-card`、`free-fall`、`peel-reveal`、`success-rate`、`run-counters`、`viewfinder`、`dawn-signal`）与夏夏动效库 2 个 MIT 组件（`nav-label` 伸缩标签底栏、`count-roll` 回弹滚字）；`showcase.html` 实机 iframe 展台 + 规则 + 场景配方；
- **许可隔离**：DawnUI 保留完整 `LICENSE.md`、`Required Notice` 与许可头，**PolyForm Noncommercial 1.0.0 仅非商业**，隔离在 `vendor/dawnui/` 不并入 MITNC，商业项目删除该目录或取得授权；夏夏保留各自 `LICENSE.txt`（MIT）；新增 `THIRD-PARTY-NOTICES.md` 与 `expressive/vendor/README.md`；
- **安卓映射**：新增 `android/DSExpress.kt`（`DSExpressMotion` 5 时长 / 3 曲线 / 错峰，`DSExpressSpring` 取自 Stringers MIT 弹簧参数 response 0.42 / damping 0.68 与叠卡 0.50 / 0.85），由新脚本校验；
- **校验与文档**：新增 `scripts/check-expressive.mjs`（8 项）与测试；新增 `DESIGN-EXPRESSIVE.md`（Google lint 0 error）、`references/expressive.md`；README / SKILL / AGENTS / index / upstream / motion / prompts / checklists / evals 同步，用例 16 → 20（`version: 7`）；`index.html` 升 v4.0 并新增第 13 节表现层入口。

## v3.5（2027-01）

- **接入三个上游**：`references/upstream.md` 新增 [夏夏的 AI 灵感动效库](https://github.com/xiaxia-motion/xiaxia-motion-library)（MIT，38 期、362 组独立动效、265 组真实交互，纯网页实现）与 [DawnUI](https://github.com/csuyincs-creator/dawnui)（**PolyForm Noncommercial 1.0.0**，387 个网页微交互、单文件导出、只读 MCP），与移动端上游 Stringers 互补；映射表、索引命令、取用流程与边界同步更新，DawnUI 单独标注非商业许可隔离；
- **明确取用边界**：只借状态顺序、手势与落点节奏、交互可用性做法与中文提示词写法；不搬 Canvas / SVG / WebGL 逐帧源码、ZIP 或提示词原文；霓虹 / 浮光 / 拟物粒子等炫技效果不进入柔和卡片体系；数值仍落回 3 曲线 5 时长、过冲 ≤6.5%、只 `transform` / `opacity`；
- **交互可用性检查**：`references/checklists.md › 上线前检查清单` 新增「拖拽取消、键盘操作、`reducedMotion` 跟随系统、状态播报」四项，`references/review.md` 与 `references/motion.md` 同步；
- **文档与用例**：README「开源对标」「致谢」补夏夏动效库与 DawnUI，`SKILL.md` / `AGENTS.md` / `DESIGN.md`（`3.5.0`）/ `index.html` 版本 v3.5；`evals/cases.json` 加第 15 条网页动效上游取用用例与第 16 条非商业许可边界用例（`version: 6`）。

## v3.4（2027-01）

- **组件动效对齐规范表**：`soft-card.css` 的 `.sc-btn-primary / .sc-btn-ghost / .sc-btn-warn / .sc-chip / .sc-row / .sc-chev` 松手回弹由 `--ui-dur-base`（0.30s）改回 `--ui-dur-slow`（0.40s `spring`）；`.sc-page` 换色由 0.35s `ease` 改为 `--ui-dur-fast` `standard`；`box-shadow` / 背景等非形变过渡补上 `standard` 曲线；底栏页签按压由 `scale(.94)` 改为 `.95` 并走 `--ui-dur-press`；
- **过冲收进 6.5% 上限**：`scTabPop`（`soft-card.css` 与 `index.html`）峰值由 `scale(1.1)`（10%）改为 `scale(1.065)`（6.5%），`references/motion.md` 与 `references/components.md` 的「图标选中」同步为 0.82 → 1.065 → 1；
- **45ms 错峰定性为延迟间隔**：明确它不是时长档，只允许写在 `transition-delay` / `animation-delay`（`calc(var(--i) * 45ms)`）；规范页错峰演示由 `.09s` / `.18s` 改为 `calc(var(--i) * 45ms)`；
- **`check-css.mjs` 补漏**：新增拦截 transition / animation 里的裸写缓动关键字（`ease` / `ease-in` / `ease-out` / `ease-in-out` / `linear`），以及 `transition-delay` / `animation-delay` 里除 45ms 以外的写死延迟；自测 7 → 9 项；
- **规范页与文档表述对齐**：`index.html` 的组件活样例全部换成三条曲线 / 五档时长令牌；列表主文案 14.5px → 15px；字阶说明改为「8 档令牌 + 页面展示字号」；阴影说明改为「三档基础 + `lg` / `glass-shadow`，组件局部柔影用 `color-mix` 派生」；`README` / `tokens.md` / `checklists.md` / `motion.md` 同步；
- **Windows 兼容**：`check-refs.mjs` 的 frontmatter 正则兼容 CRLF，新增 `.gitattributes` 固定 LF；
- **版本号与发布**：README / 规范页 v3.4，`DESIGN.md` `3.4.0`；发版后打 `v3.4` tag（此前仓库 0 个 tag / release）。

## v3.3（2027-01）

- **写入「分支与发布」规则**：`AGENTS.md` 新增 `## 分支与发布`，`README.md` 新增「分支与发布」小节与约定，`SKILL.md` 使用规则与 `DESIGN.md` Usage Notes 同步——分支开发、`main` 发版；推分支不触发 Pages，攒够一版且全量校验通过后快进合入 `main`；不强推 `main`，发版打标签；
- **版本号**：README / 规范页 v3.3，`DESIGN.md` `3.3.0`；规范数值、组件、用例未动。

## v3.2（2027-01）

- **新增 `references/upstream.md`「上游取用（不造轮子）」**：把 Stringers（`komako-workshop/stringers`，MIT）当作现成参考上游——需要新视觉风格、动效手感、交互流程或专项设计 Skill 时先去取，再映射到本系统。文档给出 9 类需求的取用映射表、四步流程与边界，并明确「上游资产不入库，只留入口与规则」以保持轻量；
- **文档入口接入**：`SKILL.md` 增 Upstream 模式与使用规则，`AGENTS.md` 增代理约定，`README.md` 增落地步骤与约定，`DESIGN.md` 更新 Style References 与 Usage Notes（版本 `3.2.0`）；
- **分册接入**：`references/build.md`（缺组件先查上游再拼）、`components.md`（组件先查上游）、`motion.md`（先抽上游弹簧参数再映射三曲线五时长）、`prompts.md`（生成前先查上游）、`review.md` / `checklists.md`（评审与上线前查上游取用与边界）；
- **用例**：`evals/cases.json` 追加第 14 条「上游取用 / 不造轮子」，`version: 4`；`evals/README.md` 同步；
- **规范页**：`index.html` 落地章节提示上游取用与边界，版本号 v3.2。

## v3.1（2027-01）

- **致谢归类更正**：真实关系是**移动端工艺底线与 60fps 动效的理念启发**，且最初的需求就把 Stringers 的「去 AI 廉价感」列为参照。已在「致谢」与「开源对标」中改正，并补上仓库链接（`komako-workshop/stringers`，MIT）；
- **反 AI 味底线纳入规范**：读其仓库 `skills/stringers/` 下的 `craft-floor.md` 并按「网页 + 安卓」改写，新增 `references/checklists.md › 反 AI 味底线`：真实内容（不编评分 / 用户数 / 销量，不造紧迫倒计时，不隐藏价格）、不用渐变文字 / 装饰性进度环 / 迷你趋势图 / 大数字盒凑版面、不为每一行贴彩色方块图标、不在标题上叠 kicker、不用皇冠 / 钻石 / 闪光贴纸暗示 Pro、不卡中卡；
- **动效纪律补全**：读其 `motion.md`，在 `references/motion.md › 实现约束` 增「合成层与 60fps」「触觉只在原生」两条，并在 `DESIGN.md` 的 Style References 增 Stringers 一行；
- **DESIGN.md**：Don'ts 追加 4 条（#26–#29），版本 `3.1.0`，Google lint 仍 0 error；
- **评审与规范页**：`references/review.md` 增 `反 AI 味检查` 小节并在评审步骤加载该清单；`references/components.md › 列表与二级页头` 注明 `.sc-r-ico` 可选；`index.html` 修正 v3.0 遗漏的「四类曲线」→「三条曲线」，版本号 v3.1。

## v3.0（2027-01）· 动效收敛与全面令牌化

- **动效收敛**：曲线 5 → **3** 条（`standard` Fluent 2 / `emphasized` M3 / `spring` Open Props，逐条注明出处）、时长 8 → **5** 档（100 / 200 / 300 / 400 / 500ms，对齐 Fluent 2 与 M3 档位）；过冲只保留在 `spring`，峰值由 9.8% 降到 **6.5%**；
- **令牌 77 → 74**：删 2 条曲线、3 条时长，新增 `--ui-fs-page`（23px）与 `--ui-fs-micro`（11px），字阶扩为 8 档；`html[data-bigfont]` 同步 8 个 `--ui-fs-*`；`DSType` 加 `page` / `micro`，`DSMotion` 改为 3 曲线 5 时长；
- **组件全面令牌化**：`soft-card.css` 的圆角、字号、间距、行高全部改为 `var(--ui-*)`（0 处绕过）；修复 `:focus-visible` 把任意组件焦点圆角压成 6px 的 bug；底栏 62 → **64px**、指示器 0.40s `standard`、胶囊圆角；主按钮胶囊、输入 `radius-md`、横幅 `radius-lg`、弹层顶角 28 与把手全圆、分段 / 开关补 48px 点击热区；
- **新增 `scripts/check-css.mjs`**：扫描 `soft-card.css` 与 `examples/*.html`，拦截绕过令牌的圆角 / 字号 / 间距 / 颜色 / 时长 / 曲线 / `z-index` 字面量（含 7 项自测）；示例页同步令牌化；
- **测试与用例**：`scripts/check-tokens.test.mjs`、`check-android.test.mjs` 更新，`node --test scripts/*.test.mjs` 共 24 项；`evals/cases.json` 加第 13 条动效收敛用例；
- **文档同步**：规范页 `index.html`（v3.0，曲线 / 时长表、字阶、组件活样例）、`references/` 全部分册、`DESIGN.md`（Google lint 0 error，74 令牌）、README（含「开源对标」与「致谢」）/ SKILL / AGENTS / evals。

## v2.0（2027-01）· 网页 + 安卓双端

- **网页 + 安卓双端**：新增 `references/platforms.md`（8 场景差异矩阵）、`references/android.md`（WebView 壳配置清单、返回键约定、最小壳代码、Compose 对照、验收清单）、`references/prompts.md`（网页端 / 安卓端提示词模板）；
- **令牌扩容 56 → 77**：新增遮罩 `--ui-overlay`、5 条缓动曲线 `--ui-ease-*`、8 档时长 `--ui-dur-*`、7 档层级 `--ui-z-*`；`soft-card.css` 中写死的曲线、时长、`z-index` 全部改为令牌引用；
- **安卓令牌映射**：新增 `android/DSTheme.kt`（Compose）与 `scripts/check-android.mjs`（6 项一致性校验 + 自测），改令牌必须两端同步；
- **Google DESIGN.md 兼容入口**：新增 `DESIGN.md`，`npx @google/design.md lint` 0 error，可 export；
- **规范页升 12 章**：新增第 12 章「网页与安卓」，顶栏加锚点，版本号 v2.0；
- **技能入口升级**：`SKILL.md` 增 Android / Prompt 模式、对齐平台差异与安卓红线；`evals/cases.json` 加 2 条安卓用例；README / AGENTS 同步改动约定。

## v1.1（2027-01）

- 新增 `SKILL.md`、`AGENTS.md`、`references/`（9 篇）、`soft-card.css`、`examples/example.html`、`evals/`、三个校验脚本与测试；
- 修正对比度：`--ui-ink-3` 浅色 `#7C8880 → #67736C`、深色 `#7C8882 → #8B9690`；`--ui-primary-strong` 浅色 `#1F8A64 → #187654`；`--ui-focus` 同步为 `#187654`；`--ui-heat-4` 浅色改为主色深档 `#187654`，深色 `--ui-heat-3` 调为 `#35795B`；新增 `--ui-knob`（开关圆点）；
- 规范页新增第 11 章「评审」，顶栏加锚点；落地节补脚本与清单；`index.html` 内联令牌补齐字阶与大字块，与 `tokens.css` 逐条一致。
