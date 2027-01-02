# 柔和卡片 · 网页与安卓通用 UI 设计规范

一套可跨项目复用的界面设计规范：**浅灰底 + 纯白大圆角卡片 + 单一强调色 + 毛玻璃悬浮胶囊**。
不绑定业务，适用于 **网页（Web、PWA、移动端 H5）与安卓（WebView 壳、Compose 原生）**；两端共用同一套令牌与组件外观，只按平台分化交互。换项目时只需换一组主色（或直接选一套官方预设），其余全部沿用。

- 在线预览：[核心规范](https://qqq80.github.io/soft-card-design-system/) · [主题色预设](https://qqq80.github.io/soft-card-design-system/presets.html) · [表现层展台](https://qqq80.github.io/soft-card-design-system/showcase.html)
- 当前版本：**v4.7**（2027-01）· 更新记录见 [CHANGELOG.md](CHANGELOG.md)
- AI 代理入口：`SKILL.md`（可整仓作为 Agent Skill 加载）
- 许可：MIT + NO CLAUDE（见文末）

> 视觉与动效语言源自 [清心记](https://github.com/qqq80/qingxinji) v1.3 改版，借鉴了 [Melody](https://github.com/Haif-07/Melody) 的 Miuix 风格卡片与交互逻辑，并去掉了全部业务绑定后独立成册。针对清心记的专用规范保留在清心记仓库的 `design-system/` 目录。

## 主题色与预设

规范只允许**一个强调色**，但不圈死它是哪种颜色。默认值是雾靛蓝，同时内置 7 套官方预设（浅 / 深两套全部预校验 WCAG AA），按项目气质选用即可：

| 方案 | slug | 浅色 primary / strong | 气质 |
|---|---|---|---|
| **雾靛蓝（默认）** | — | `#3E7CB1` / `#2A5D8F` | 冷静专业，通用 |
| 翡翠绿 | `emerald` | `#2E9E77` / `#187654` | 自然 · 生机；自然 / 记录类 |
| 陶土珊瑚 | `terracotta` | `#C4643C` / `#A34A28` | 温暖 · 有质感；生活 / 餐饮类 |
| 紫藤 | `violet` | `#7B5EA7` / `#5D4484` | 优雅 · 有格调；工具 / 创作类 |
| 玫瑰豆沙 | `rose` | `#B25B7A` / `#8E3F5C` | 柔和 · 亲和；健康 / 社区类 |
| 海雾青 | `ocean` | `#2B7A8C` / `#1D5C6D` | 清爽 · 平静；效率 / 阅读类 |
| 石墨蓝灰 | `slate` | `#56677A` / `#3E4E5F` | 中性 · 冷静；写作 / 笔记类 |
| 苔绿 | `moss` | `#6E8F3C` / `#516B2A` | 松弛 · 田园；园艺 / 慢生活 |

**在哪看颜色**：在线[主题色预设页](https://qqq80.github.io/soft-card-design-system/presets.html)——点击色卡整页实时换色，所见即所得；源文件在 [`presets/`](presets/)，每个文件头部注释写明气质与用法；选型详情见 `references/tokens.md › 官方主题色预设`。

**两种接入方式**：

```html
<!-- ① 产品内多主题：运行时叠加，深色模式自动跟随 -->
<link rel="stylesheet" href="presets/terracotta.css">
<html lang="zh-CN" data-accent="terracotta">
```

```bash
# ② 单文件 HTML / WebView 壳写死一套：静态烘焙，自动同步
#    tokens.css、index.html、android/DSTheme.kt 与文档颜色表
node scripts/apply-preset.mjs --list          # 列出全部预设
node scripts/apply-preset.mjs --set ocean     # 烘焙一套
node scripts/apply-preset.mjs --reset         # 恢复默认雾靛蓝
```

**自造颜色**：预设之外想自定义，按 `references/tokens.md › 换主色的算法` 只替换 5 个值（见「用到项目里」第 2 步），改完跑 `node scripts/contrast.mjs` 校验对比度；不达标用 `node scripts/suggest-contrast.mjs --fg "#7FA9D1" --bg "#FFFFFF"` 求最小改动的合规色。烘焙出的颜色同样适用于启动图标：图标一律「中性浅底 + 主色图形」，禁止主色满铺当底（规范见 `DESIGN.md › App Icon`）。

## 仓库内容

| 文件 | 作用 |
|---|---|
| `SKILL.md` | **AI 代理入口**：模式（评审 / 改进 / 新建 / 安卓 / 审计 / 换肤 / 提示词 / 避坑）、参考索引、使用规则、红线、常用命令 |
| `constraints.json` | **可校验质量门槛**：对比度 4.5 / 3、最小字号 12、触控 44、圆角四档、五档时长、图标占比 60–70%；门禁脚本从它读取，`check-constraints.mjs` 校验不漂移 |
| `DESIGN.md` | **Google DESIGN.md（alpha）兼容入口**：YAML 令牌 + 固定章节，可 `npx @google/design.md lint` 校验并 `export`；含应用启动图标规范 |
| `DESIGN-EXPRESSIVE.md` | **表现层子规范**（显式开启的炫酷层）：舞台 / 排版 / 五时长三曲线 / 组件清单 / 许可边界 |
| `showcase.html` | **表现层实机展台**（零外链）：10 个上游现成组件 iframe + 表现层规则 + 场景配方，支持深浅色切换 |
| `presets.html` | **主题色预设预览页**：点击色卡整页实时换色 |
| `presets/*.css` | 7 套官方主题色预设（`data-accent` 运行时叠加或 `apply-preset.mjs` 烘焙） |
| `AGENTS.md` | 仓库导航与改动约定（给编码代理与维护者） |
| `index.html` | 规范说明页（单文件、零依赖）。13 章：原则 / 色彩 / 字体 / 尺度 / 布局 / 组件 / 动效 / 主题与无障碍 / 正误 / 落地 / 评审 / 网页与安卓 / 表现层 |
| `tokens.css` | 核心设计令牌（**唯一数值来源**）：浅色 / 深色 / 大字共 74 条 `--ui-*` 变量，可直接复制进项目 |
| `soft-card.css` | 核心组件样式表（`.sc` 作用域）：卡片、按钮、标签、横幅、开关、输入、步进器、弹层、底栏等，全部走 `var(--ui-*)` |
| `expressive-tokens.css` / `expressive.css` | 表现层令牌（`--ex-*`）与舞台版式（`.sx-*`），仅 `data-surface="expressive"` 生效，不覆盖 `--ui-*` |
| `expressive/vendor/` | 表现层现成组件（核心不依赖）：DawnUI 8 个（**仅非商业**）、夏夏 2 个（MIT），保留各自许可 |
| `android/DSTheme.kt` | 安卓核心令牌映射（Compose），与 `tokens.css` 一一对应；`DSExpress.kt` 为表现层映射 |
| `examples/example.html` | 只引 `tokens.css` + `soft-card.css` 的落地样板，含主题 / 大字切换、弹层与步进器交互（`initStepper`） |
| `THIRD-PARTY-NOTICES.md` | 第三方许可告知 |
| `references/` | 15 篇分册：令牌、组件、布局、动效、无障碍、平台差异、安卓、表现层、提示词、上游取用、评审、构建、审计、清单、[踩坑录](references/pitfalls.md) |
| `scripts/*.mjs` | 校验与工具（见下方「自检命令」）；`scripts/*.test.mjs` 为配套自测；`package.json` 只声明可选依赖（axe 扫描用），运行时仍零依赖 |
| `evals/cases.json` | 28 条中文评审 / 新建 / 审计 / 安卓 / 步进器 / 返回栈 / 层级收纳 / 时序竞态 / 交互语义等用例（含期望与禁止项） |
| `reports/` | 一页式验收汇报（如 `v4.5.1-acceptance.html`），随预览产物上传、由 Pages 发布 |

## 快速开始

### 1. 人读

浏览器直接打开 `index.html`（或在线 Pages）。先看 01 原则与 06 组件；要落地看 10；要评审看 11；做安卓看 12。想看炫酷层与现成组件实机打开 `showcase.html`。

### 2. 用到项目里

**网页 / H5**

1. **复制两个文件** — `tokens.css`、`soft-card.css` 放进项目（前者在前）。`--ui-*` 前缀可保留，也可全局改名。
2. **定主色** — 选一套[官方预设](#主题色与预设)，或只替换 5 个值：

   | 令牌 | 浅色默认 | 深色默认 | 用途 |
   |---|---|---|---|
   | `--ui-primary` | `#3E7CB1` | `#8CBCDF` | 图形、图标、装饰 |
   | `--ui-primary-strong` | `#2A5D8F` | `#8CBCDF` | 正文级文字、主按钮底 |
   | `--ui-primary-2` | `#7FA9D1` | `#A9CFE9` | 渐变、次级图形 |
   | `--ui-primary-soft` | `#E3EDF6` | `#1C2C3A` | 选中态浅底、标签底 |
   | `--ui-on-primary` | `#FFFFFF` | `#0A1420` | 主色上的文字 |

   改完跑 `node scripts/contrast.mjs tokens.css` 校验。
3. **拼三件套** — 页面 = 大标题页头（`.sc-head`）+ 28 圆角卡片（`.sc-card`）+ 底部悬浮胶囊（`.sc-tabbar`）；其余组件按 `references/components.md` 用 `.sc-*` 类，整页骨架照抄 `examples/example.html`。
4. **按清单验收** — `references/checklists.md`：字号下限 12px、触控区 ≥ 44px、对比度（正文 ≥ 4.5:1，图形 ≥ 3:1）、减弱动态、深色与大字在 320px 下不溢出。
5. **缺现成模式先取上游** — 新风格 / 动效 / 流程不在本仓库时，按 `references/upstream.md` 去上游取现成，只抽参数与结构并换成 `--ui-*` 令牌；上游资产不入库。

**表现层（演示 / 汇报 / 落地页，可选）**

1. 在 `html` 上加 `data-surface="expressive"`，按顺序引 `tokens.css` → `soft-card.css` → `expressive-tokens.css` → `expressive.css`。
2. 从 `expressive/vendor/` 取现成组件（DawnUI 8 个、夏夏 2 个），**不手搓复杂微交互**；配方见 `showcase.html` 与 `references/expressive.md`。
3. 守边界：同屏 2 个主动动效组件（演示页可 3 个）；DawnUI 目录**仅非商业**，商业项目删除或取得授权（见 `THIRD-PARTY-NOTICES.md`）。
4. 验收 `node scripts/check-expressive.mjs`；浏览器看 320 / 390 / 1280 × 浅 / 深 / 大字，`prefers-reduced-motion` 下无动效。

**安卓**

1. **WebView 壳（默认）** — 页面仍是同一份单文件 HTML；按 `references/android.md` 配壳：`viewport-fit=cover`、`textZoom=100` + `data-bigfont`、关闭 `setForceDark`、返回键转给 `window.dsBack()`。
2. **Compose 原生（可选）** — 复制 `android/DSTheme.kt`，令牌用 `dsColors()` / `DSSpace` / `DSRadius` / `DSType` / `DSMotion`；改完跑 `node scripts/check-android.mjs`。
3. **平台差异** — 8 个场景的网页 / 安卓分工见 `references/platforms.md`。

### 3. 给 AI 代理用

- 把本仓库作为 Agent Skill 目录：入口 `SKILL.md`，参考按需从 `references/` 加载。支持 submodule、直接复制目录，或把 `SKILL.md` 路径写进项目的代理规则文件。
- 也可用 `DESIGN.md`：支持 Google DESIGN.md 的工具可 `lint` / `export`；提示词模板在 `references/prompts.md`。
- 代理会做的事：按 `references/review.md` 出评审、按 `references/build.md` 写页面、按 `references/audit.md` 查代码、改色后跑 `contrast.mjs` 与 `check-android.mjs`。
- `evals/cases.json` 可当作回归清单。

## 必须守住的约定

- 颜色一律走 `var(--ui-*)`，不写死色值；深色主题只替换令牌，不为深色单独写样式。
- 强调色只有一个（主色）；金色只用于荣誉/提示，暖色只用于警示与错误。
- 卡片不描边、不重投影；用留白和 28 圆角分组，卡片间距 12px。
- 圆角只有四档：12 / 16 / 28 / 999（按钮、分段、开关、步进器走 999，输入走 16，横幅与底部弹层顶角走 28）；间距走 4px 网格。
- 动效只解释因果：只用 `transform` / `opacity` 与 3 条曲线、5 档时长；过冲只限 `spring` 且峰值 6.5%；45ms 错峰只作延迟间隔；全部可被 `prefers-reduced-motion` 关闭。
- 组件与示例页不写死圆角、字号、间距、颜色、时长、曲线与 `z-index`，一律走 `var(--ui-*)`；不裸写 `ease` / `linear`；由 `check-css.mjs` 拦截。
- 底栏常驻，不因滚动收缩、隐藏或改变高度。
- 克制、不制造焦虑：不用大红大叉，不用闪动倒数，错误用浅暖底 + 深暖字说明原因。
- 文字对比度 ≥ 4.5:1；`primary` 不写正文，`primary-strong` 才承载文字与主按钮。
- 网页与安卓共用同一套令牌：改 `tokens.css` 必须同步 `android/DSTheme.kt` 与 `index.html` 内联，并跑 `check-tokens` / `check-android` / `check-css`。
- 安卓页面必须逐级返回（`window.dsBack()` 唯一入口），系统字体放大只切 `data-bigfont`，深色不强制反色。
- 不造轮子：本仓库没有的现成风格 / 动效 / 流程，先按 `references/upstream.md` 去上游取现成；核心层只取参数、结构与检查项，资产不入库。
- 表现层双轨：核心层不引用 `--ex-*`；表现层只在 `data-surface="expressive"` 下生效、不覆盖 `--ui-*`，复杂微交互取现成组件不手搓。
- 分支开发、`main` 发版：攒够一版且校验全过再合入 `main`；`main` 只快进、不强推，发版打标签。

## 自检命令

```bash
node scripts/contrast.mjs                      # tokens.css 全部配对（54 对）
node scripts/contrast.mjs --fg "#2A5D8F" --bg "#FFFFFF"
node scripts/check-tokens.mjs                  # tokens.css ↔ index.html ↔ tokens.md
node scripts/check-android.mjs                 # tokens.css ↔ android/DSTheme.kt
node scripts/check-css.mjs                     # soft-card.css 与示例页令牌化（无字面量）
node scripts/check-presets.mjs                 # 预设层协议门禁（AA、时长单调、零漂移、官方预设校验）
node scripts/apply-preset.mjs --list           # 主题色预设：--set <slug> 烘焙 / --reset 恢复默认
node scripts/check-expressive.mjs              # 表现层校验（8 项）
node scripts/check-constraints.mjs             # 质量门槛一致性（constraints.json ↔ 令牌 ↔ 文档）
node scripts/check-refs.mjs                    # 引用、路径、用例数与页面版本号
node scripts/check-release.mjs                 # 发版预检（CHANGELOG ↔ constraints.json ↔ release.yml）
node scripts/install-skill.mjs [--check]       # 同步安装本机 Skill（--check 只查漂移）
node scripts/suggest-contrast.mjs --fg "#7FA9D1" --bg "#FFFFFF"   # 不达标时求最小改动合规色
node scripts/audit.mjs path/to/app.css         # 外部项目审计（启发式）
node scripts/audit.mjs path/to/app.css --baseline audit-baseline.json   # 只看新增问题
node scripts/extract-design.mjs path/to/project --out DESIGN.extracted.md # 逆向抽取设计系统草稿
node scripts/check-a11y.mjs                    # axe 扫描（需先 npm install；四页 × 深浅，0 条 serious/critical）
node scripts/check-layout.mjs                  # 布局回归（320/390/1280 × 深浅 × 大字，0 横向溢出；需 npm install）
node scripts/check-backkey.mjs page.html --shell MainActivity.java  # WebView 壳返回键契约、唯一叠层清单与 A7 就绪/同步时序
node scripts/check-hierarchy.mjs page.html        # 两级收纳与语义骨架门禁（与 backkey 共用叠层清单）
node scripts/check-semantics.mjs page.html        # 业务页交互语义门禁（语义化元素、可访问名、aria-* 同步）
node scripts/check-backkey-runtime.mjs examples/example.html # 逐层返回与同步桥回归（需 npm install，可用 CHROMIUM_PATH）
node --test scripts/*.test.mjs                 # 脚本自测
npx @google/design.md lint DESIGN.md           # 核心 DESIGN.md 兼容校验（0 error）
npx @google/design.md lint DESIGN-EXPRESSIVE.md # 表现层子规范校验（0 error）
```

## 分支与发布

`main` 是发布线（GitHub Pages 从 `main` 构建），分支是工作区。**不想频繁发版，就把改动留在分支上**；攒够一版、全量校验通过，再推 `main` 发版。

1. 开分支：先 `git fetch origin main:main` 同步本地 `main`，再 `git switch -c feat/v4.4`（一版一条）。
2. 开发中：在分支上随时 commit / push（`git push -u origin feat/v4.4`），可当远端备份；推分支不影响线上。
3. 发版前：跑完上面的全部自检命令（含两个 Google lint），全绿。
4. 发布：`git push origin HEAD:main` 快进，或开 PR 合并；**不要强推 `main`**。`.github/workflows/gate.yml` 在 `feat/**`、`main` 推送、`v*` 标签与 PR 上自动跑全量门禁，`main` 已开启必需 `gate` 检查与禁止强推。推送后 1–2 分钟 Pages 自动重建上线；每次 CI 还会把当前分支的页面打成 `preview-<run_id>` artifact，分支上随时可下载离线体验，不必先合 `main`。
5. 收尾：`git tag v4.4 && git push origin v4.4`；分支可留可删。

完整规则（给 AI 代理与维护者）见 `AGENTS.md › 分支与发布`。

## 版本历史

各版本改动明细见 [CHANGELOG.md](CHANGELOG.md)：v4.7 WebView 返回栈一致性、两级收纳与交互语义门禁 · v4.6 发版预检、布局回归与工具链实战加固 · v4.5 步进器交互打磨 · v4.4 核心步进器 + 质量门槛与工具链 · v4.3 主题色预设与烘焙脚本 · v4.2 雾靛蓝主色 + 启动图标规范 · v4.1 核心组件 + Vela UI 上游 · v4.0 表现层双轨 · v3.x 动效收敛 / 上游取用 / 分支规则 · v2.0 网页 + 安卓双端 · v1.1 技能化改造。

## 参考与致谢

**参考实现**：[清心记](https://github.com/qqq80/qingxinji) — 本规范的完整落地实例；[Melody](https://github.com/Haif-07/Melody) — Miuix 卡片与按压动效的灵感来源。

以下数值、许可与检查项均按各项目源码核对；仅取用与令牌 / 尺寸 / 工艺检查直接相关的部分，不复制实现代码：

| 项目 | 许可 | 本系统落点 |
|---|---|---|
| Material 3 / AndroidX | Apache-2.0 | 底栏 64dp、`emphasized` 曲线与时长档位 |
| Fluent 2 | MIT | `standard` 曲线、8 档时长收敛为 5 档 |
| Carbon / Shopify Polaris | Apache-2.0 / MIT | 时长阶梯与步进思路 |
| Open Props | MIT | `spring` 曲线（过冲 6.5%） |
| shadcn/ui / Radix Themes | MIT | 按钮高度、间距与圆角量级基准 |
| Google DESIGN.md | — | 规范格式、lint 与 export 工具链 |
| Radix Colors | MIT | 12 阶色板参考 |
| [Stringers · 什么值得做](https://github.com/komako-workshop/stringers) | MIT | 移动端上游：风格卡 / 60fps 动效 / 流程 / 设计 Skill，按 `references/upstream.md` 取用；反 AI 味底线与 60fps 纪律来源；表现层弹簧参数出处 |
| [夏夏的 AI 灵感动效库](https://github.com/xiaxia-motion/xiaxia-motion-library) | MIT | 网页动效上游；表现层收录 `nav-label` / `count-roll` 现成实现 |
| [DawnUI](https://github.com/csuyincs-creator/dawnui) | **PolyForm 非商业** | 网页微交互上游；表现层收录 8 个交互组件于 `expressive/vendor/dawnui/`，**仅限非商业** |
| [Vela UI（同作者自产）](https://github.com/qqq80/vela-ui) | MIT | 可商用组件结构与工程门禁上游；只借结构与纪律，不搬令牌与色板；抽取实测见 [references/vela-ui-mapping.md](references/vela-ui-mapping.md) |

另致谢 `awesome-design-md`（getdesign.md）的 DESIGN.md 集合思路。

## 许可

[MIT + NO CLAUDE License (MITNC-1.0)](LICENSE)

除 Anthropic, PBC 及其关联方、员工、外包与 Claude 系列产品 / 爬虫 / 内部研究模型外，任何个人、组织与 AI 工具均可免费使用、修改、分发与商用，衍生作品须保留同样的排除条款。该协议属于 source-available（源代码可用），不是 OSI 认证的标准开源许可。协议原文见 [the-shop/mitnc](https://github.com/the-shop/mitnc)。

**混合许可提示**：`expressive/vendor/dawnui/` 下的 DawnUI 组件沿用 **PolyForm Noncommercial 1.0.0**，不属于上述 MITNC 授予范围，仅限非商业使用；完整清单与边界见 `THIRD-PARTY-NOTICES.md` 与 `expressive/vendor/README.md`。`expressive/vendor/xiaxia/` 为 MIT，可商用（保留 `LICENSE.txt`）。
