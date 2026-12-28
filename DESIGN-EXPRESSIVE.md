---
version: alpha
name: Soft Card Expressive
description: "柔和卡片表现层（Expressive Tier）子规范：显式启用、有因果的炫酷，允许霓虹、渐变与光谱光感；舞台与令牌独立于核心层，现成动效组件取自上游库并保留各自许可。"
colors:
  primary: "#2E9E77"
  primary-strong: "#187654"
  ink: "#151916"
  surface: "#FFFFFF"
  bg: "#F4F6F5"
  stage: "#0C1210"
  stage-ink: "#F2F6F3"
  stage-line: "rgba(255, 255, 255, 0.12)"
  stage-highlight: "rgba(255, 255, 255, 0.08)"
typography:
  hero:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif"
    fontSize: 88px
    fontWeight: 800
    lineHeight: 0.96
    letterSpacing: -0.04em
  chapter:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif"
    fontSize: 44px
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: -0.03em
  lead:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.75
    letterSpacing: 0em
rounded:
  md: 16px
  lg: 28px
spacing:
  gutter: 24px
  content-max: 1120px
  stage-embed: 300px
  stage-embed-tall: 380px
motion:
  tap:
    duration: 120ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.16, 1, 0.3, 1)"
  step:
    duration: 240ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.16, 1, 0.3, 1)"
  scene:
    duration: 480ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.65, 0, 0.35, 1)"
  hero:
    duration: 760ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.16, 1, 0.3, 1)"
  cinematic:
    duration: 1200ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.65, 0, 0.35, 1)"
  pop:
    duration: 480ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.34, 1.56, 0.64, 1)"
---

# Soft Card · 表现层子规范（Expressive Tier）

> 双轨子规范：核心 `DESIGN.md` + `tokens.css` / `soft-card.css` 保持不变；本文件定义显式开启的表现层。
> 启用条件：`<html data-surface="expressive">`，并引入 `expressive-tokens.css` + `expressive.css`。
> 数值来源：`expressive-tokens.css`（`--ex-*`）；安卓映射：`android/DSExpress.kt`；校验：`node scripts/check-expressive.mjs`。

## Overview

**定位**：为演示、汇报、落地页、活动页与产品高光时刻（启动、空态、成就、完成）提供有因果的炫酷层。核心层服务业务界面（表单、设置、列表、结算），表现层只在明确选用的表面生效，不反向影响默认层。

**三条原则**

1. **有因果，有惯性**：每个动作回应一次操作、一次数值变化或一段滚动。允许惯性与回弹把一次操作自然走完（拖拽、甩动、磁吸、蓄力、碰撞），不做无视用户的无休止装饰循环。
2. **用现成的，不手搓**：复杂微交互直接从上游组件库取现成实现（DawnUI、夏夏动效库、Uiverse），表现层只提供舞台、排版、令牌与适配建议；弹簧与节奏参考 Stringers。商用优先选 MIT 的夏夏与 Uiverse（32 件），DawnUI 只在非商业项目使用。
3. **可关闭、可降级**：所有自绘舞台动效在 `prefers-reduced-motion: reduce` 下直接到终态；上游组件使用其自带 reducedMotion；中低端安卓机减少同屏组件与光效。
4. **视觉不设限（v4.2）**：霓虹、渐变、光谱、玻璃拟态与彩色投影都可用，默认层（核心）的克制规则不变；底线只有对比度、信息不依赖颜色、减弱动态三点。

**何时使用 / 不使用**

| 使用 | 不使用 |
|---|---|
| HTML 演示 / 汇报页、落地页 / 活动页 | 表单、设置、列表、明细、结算等业务界面 |
| 启动页、空态、成就、完成反馈的一次性高光 | 常驻仪表盘、后台表格、需要长时间阅读的页面 |
| 需要「看一眼就记住」的单个关键数字 / 权益 / 结论 | 整页每个模块都是动效、没有静态阅读区 |

## Colors

核心调色板（`tokens.css`）全部继承；表现层在核心主色与舞台常量之外，**自 v4.2 起放开霓虹、渐变、光谱与玻璃光感**，不再限制色族数量：

- **stage `#0C1210`**：深色展台底，浅色 / 深色主题下都保持深色，避免组件在浅底发灰。
- **stage-ink `#F2F6F3`**：展台上的辅助文字与描边基线。
- **主色光感**：`--ex-glow-primary / gold / info` 用 `color-mix()` 从 `--ui-primary` / `--ui-gold` / `--ui-info` 派生；换主色只改核心 5 个主色值，这部分自动跟随。
- **光谱 / 霓虹（固定色相，不随主色走）**：`--ex-neon-lime / cyan / blue / violet / magenta / amber / red`，以及由它们派生的 `--ex-spectrum`（六色光谱条）、`--ex-grad-neon-bg`（三层霓虹背景）、`--ex-grad-neon-text`（深底渐变字）、`--ex-grad-spectrum-ink`（浅底深一档渐变字）、`--ex-glow-neon-cyan / magenta`、`--ex-edge-neon`、`--ex-shadow-neon`。
- **允许**：紫黑 / 蓝紫渐变底、霓虹描边与外发光、彩虹光谱、玻璃拟态、彩色投影、多层阴影、渐变标题字；光感可铺满首屏、展台与整页背景，不再限定「最多 2 种色族」。
- **保留的底线**：正文文字与底色仍须 ≥ 4.5:1、图形与描边 ≥ 3:1；霓虹渐变只用于标题、装饰条与舞台，不用于长段正文；浅色主题下渐变字改用 `--ex-grad-spectrum-ink` 深色版本；颜色不能是唯一的信息载体（状态仍需文字 / 图标）。

## Typography

字体栈沿用核心系统无衬线；不引入外部字体。

- 首屏标题用 `--ex-fs-hero`（`clamp(2.75rem, 8vw, 5.5rem)`），800 字重、行高 0.96、字距 `-.04em`；强调词可用主色、霓虹渐变字（`--ex-grad-neon-text` / 浅色 `--ex-grad-spectrum-ink`）或外发光。
- 章节标题用 `--ex-fs-chapter`（`clamp(1.75rem, 4.2vw, 2.75rem)`），800 字重、行高 1.05；章节编号用等宽 12–13px。
- 导语用 `--ex-fs-lead`（`clamp(1rem, 1.6vw, 1.125rem)`），行高 1.75，最大 46ch。
- 大字模式 `html[data-bigfont]` 只放大三层展示字号，不改布局与组件。
- 卡片标题、正文、标注继续使用核心 `.sc-*` 字阶，不在表现层另起一套字阶。

## Layout

- 页面最大宽度 `--ex-max: 1120px`，左右留白 `--ex-gutter`（桌面 24、窄屏 16）。
- 首屏两栏：左文案（1.04fr）+ 右展台（0.96fr）；≤900px 改单栏。
- 组件展台用自适应网格 `repeat(auto-fit, minmax(min(100%, 300px), 1fr))`；每个展台卡 = 标题区 + 舞台 + 一句说明 + 来源脚注。
- 展台高度 `--ex-embed-h: 300px`（重点组件 `--ex-embed-h-tall: 380px`）；≤720px 收至 260 / 320。
- 章节间距 `clamp(56px, 8vw, 92px)`；不靠描边分区，用留白与节标题分隔。
- 顶部胶囊与核心规范页同语言，移动端隐藏横向导航，只留品牌、版本与主题切换。

## Elevation & Depth

- 普通内容卡沿用核心 `--ui-shadow-card`；舞台用 `--ex-shadow-stage`（大范围深投影 + 1px 内高光），把黑色展台从浅底托起。
- 主按钮柔影可加深至 `0 14px 34px color-mix(in srgb, var(--ui-primary) 34%, transparent)`，只给首屏唯一主按钮。
- 舞台内部高光用 `linear-gradient(160deg, var(--ex-stage-highlight), transparent 38%)`；允许叠多层阴影与彩色 / 霓虹外发光（`--ex-glow-neon-cyan / magenta`、`--ex-shadow-neon`），也允许彩色投影，但同一卡片的投影方向应保持一致。
- 层级只走核心七档 `--ui-z-*`；表现层只增加 `--ex-z-aurora: -1`（背景光在内容之后）。

## Shapes

- 舞台外框 `--ui-radius-lg`（28px）、内嵌组件舞台 `--ui-radius-md`（16px）、按钮与标签沿用核心 999px。
- 不新增圆角档位；组件库内部自带的圆角保持不变（它们属于上游组件的一部分）。

## Motion & Micro-interaction

**表现层五档时长 + 三条曲线**（独立于核心 3 曲线 5 时长，不允许跨轨混用）：

| 令牌 | 值 | 曲线 | 用途 |
|---|---|---|---|
| `--ex-dur-tap` | `.12s` | glide | 按压与即时点按回应 |
| `--ex-dur-step` | `.24s` | glide | 小位移、卡片轻浮、状态替换 |
| `--ex-dur-scene` | `.48s` | sweep / pop | 翻转、贴纸、场景切换、单次弹性落位 |
| `--ex-dur-hero` | `.76s` | glide | 首屏入场、章节揭示 |
| `--ex-dur-cinematic` | `1.2s` | sweep | 长叙事、滚动驱动 |
| `--ex-stagger` | `70ms` | — | 错峰延迟间隔，不是时长档 |

| 曲线 | 值 | 说明 |
|---|---|---|
| glide | `cubic-bezier(.16, 1, .3, 1)` | Ease Out Expo；入场、揭示、滚动推进 |
| sweep | `cubic-bezier(.65, 0, .35, 1)` | Ease In Out Cubic；翻转、往返、环境光漂移 |
| pop | `cubic-bezier(.34, 1.56, .64, 1)` | DawnUI shared spring；CSS 曲线只做单次落位，过冲 9.8%（上限 12%）；JS 物理组件不受此限，见下方第 6 条 |

**实现约束**

1. 自绘舞台只动 `transform` / `opacity`；`filter` / `backdrop-filter` 只做一次性或固定层光感，不逐帧动布局属性。
2. 滚动揭示用 `animation-timeline: view()` / `scroll()` 渐进增强，不支持时内容默认可见，不允许默认隐藏。
3. 同屏最多 3 个主动动效组件（演示/汇报可 4 个）；同屏只有一个 `.sc-btn-primary`。
4. 所有自绘动效必须在 `@media (prefers-reduced-motion: reduce)` 下 `animation: none; transition: none`；上游组件用其自带 reducedMotion。
5. 禁止：无视用户操作的无休止装饰循环（常驻自转、呼吸光晕、漂浮粒子）、错误抖动闪烁、倒数脉冲、假紧迫感、用动效隐藏关键信息。由操作触发的惯性滑行、碰撞、回弹、蓄力过程应自然衰减到静止，不算装饰循环。
6. **物理优先**：拖拽、甩动、磁吸、蓄力、碰撞类交互由 JS 弹簧 / 惯性 / 摩擦驱动，不套用 CSS 时长档，改用 `response`（建议 0.25–0.6s）与 `damping ratio`（建议 0.35–0.85）描述；允许明显过冲（上限 25%）与中途打断续接（retarget 保留当前速度），但必须能松手取消或回弹到静止。CSS 过渡仍只用三曲线五时长。

**现成组件清单（见 `expressive/vendor/README.md`）**

| 组件 | 来源 | 许可 | 交互 |
|---|---|---|---|
| `glass-metrics` 流体玻璃卡片 | DawnUI | PolyForm Noncommercial 1.0.0 | drag |
| `pop-up-card` 立体卡片 | DawnUI | PolyForm Noncommercial 1.0.0 | drag |
| `free-fall` 坠字片头 | DawnUI | PolyForm Noncommercial 1.0.0 | drag |
| `peel-reveal` 揭开贴纸 | DawnUI | PolyForm Noncommercial 1.0.0 | drag |
| `success-rate` 成功率 | DawnUI | PolyForm Noncommercial 1.0.0 | tap |
| `run-counters` 运行计数 | DawnUI | PolyForm Noncommercial 1.0.0 | tap |
| `viewfinder` 入场取景框 | DawnUI | PolyForm Noncommercial 1.0.0 | drag |
| `dawn-signal` 晨光粒阵 | DawnUI | PolyForm Noncommercial 1.0.0 | drag |
| `tape-picker` 卷尺选择 | DawnUI | PolyForm Noncommercial 1.0.0 | drag · 甩动惯性 + 吸附落点 |
| `sling-send` 弹弓发送 | DawnUI | PolyForm Noncommercial 1.0.0 | drag · 蓄力 + 抛射 |
| `spring-order` 磁吸排序 | DawnUI | PolyForm Noncommercial 1.0.0 | drag · 磁吸 + 邻居让位 |
| `after-hours` 拉绳吊灯 | DawnUI | PolyForm Noncommercial 1.0.0 | drag · 摆锤 + 回弹 |
| `acrylic-orbit` 亚克力环形卡片 | DawnUI | PolyForm Noncommercial 1.0.0 | drag · 半透明玻璃卡片 + 环形视角 |
| `swatch-fan` 折扇色卡 | DawnUI | PolyForm Noncommercial 1.0.0 | tap · 扇形色卡 + HEX 复制 |
| `wave-fader` 潮汐音量 | DawnUI | PolyForm Noncommercial 1.0.0 | drag · 液面倾斜 + 晃荡 |
| `prism-split` 棱镜分账 | DawnUI | PolyForm Noncommercial 1.0.0 | drag · 光谱分束 |
| `streak-flame` 连续打卡 | DawnUI | PolyForm Noncommercial 1.0.0 | tap · 火焰渐变 + 余烬 |
| `fade-to-dust` 片场短讯 | DawnUI | PolyForm Noncommercial 1.0.0 | tap · 文字化成碎屑 |
| `ink-tide` 潮墨字浪 | DawnUI | PolyForm Noncommercial 1.0.0 | drag · 墨浪字形起伏 |
| `spotlight-hint` 聚光提示 | DawnUI | PolyForm Noncommercial 1.0.0 | drag · 聚光灯 + 遮罩挖孔 |
| `constellation-rating` 星砂评分 | DawnUI | PolyForm Noncommercial 1.0.0 | drag · 星光迸散 |
| `vinyl-scrub` 唱片搓碟 | DawnUI | PolyForm Noncommercial 1.0.0 | drag · 唱盘摩擦 + 搓碟 |
| `nav-label` 伸缩标签底栏 | 夏夏动效库 | MIT | tap + 键盘 |
| `count-roll` 回弹滚字 | 夏夏动效库 | MIT | tap + 键盘 |
| `26-switch-glass` 液态玻璃开关 | 夏夏动效库 | MIT | tap · 逐像素折射开关 |
| `27-progress-liquid` 液态玻璃管进度条 | 夏夏动效库 | MIT | drag · 液面进度设定 |
| `35-like-neon` 霓虹通电点赞 | 夏夏动效库 | MIT | tap · 连点计数 |
| `38-count-flip` 机械翻页计数 | 夏夏动效库 | MIT | tap / drag · 机械翻牌 |
| `nordic/*` 北欧极简 12 件 | 夏夏动效库 | MIT | tap / drag + 键盘；开关、分段、提示、抽屉、评级、色票、排序、滑盘、播放器、计时环、工具坞、标签 |
| `uiverse/*` 14 件纯 CSS 外观 | Uiverse（uiverse-io/galaxy） | MIT | hover / checked / focus；玻璃 / 霓虹 / 渐变按钮、票券与 3D 卡片、叙事开关、加载态、搜索与登录表单 |

## Voice & Content Strategy

- 文案可以更有力：说清发生了什么与下一步，标题与动词允许更强张力，但不用「限时」「最后机会」等制造焦虑或假紧迫的词。
- 一个展示模块最多 2 个强调词；不用 emoji 当图标。
- 数字动效必须有真实数据来源；没有真实数字就给静态说明，不编造指标与装饰性趋势图。
- 来源与许可必须可达：展台卡脚注写明上游项目与「单独打开」链接。

## Components

表现层不自造按钮、输入框、卡片、标签：这些一律复用 `soft-card.css` 的 `.sc-*` 与 `soft-card.css` 交互状态。

| 表现层结构 | 类 / 文件 | 说明 |
|---|---|---|
| 页面外壳 | `data-surface="expressive"` + `.sx-wrap` | 显式启用；最大 1120px |
| 顶部胶囊 | `.sx-topbar` / `.sx-iconbtn` | 复用核心玻璃胶囊语言与七档层级 |
| 首屏 | `.sx-hero` + `.sx-aurora` + `.sx-hero-stage` | 光感背景由 `--ex-grad-aurora` 派生 |
| 章节 | `.sx-chapter` + `.sx-chapter-head` | 编号 / 标题 / 一句说明 |
| 展台卡 | `.sx-tile` + `.sx-tile-stage` | 深色舞台 + iframe 现成组件 + 来源脚注 |
| 滚动揭示 | `.sx-reveal` | 仅 `animation-timeline: view()` 渐进增强 |
| 规则卡 / 表格 / 代码 | `.sc-card` + `.sx-table` / `.sx-code` | 复用核心卡片；不新造视觉 |
| 上游组件 | `expressive/vendor/dawnui/*.html`、`expressive/vendor/xiaxia/*/` | 原样使用，保留许可文件 |

**组合配方**

- **演示 / 汇报**：`viewfinder` 转场 → `success-rate` 或 `count-roll` 揭示关键数字 → 只留一个 `.sc-btn-primary` 收束。
- **落地页 / 活动页**：`pop-up-card` 或 `peel-reveal` 做首屏权益揭示 → `dawn-signal` 一次性点亮 → `.sc-btn-primary` 转化。
- **产品高光时刻**：`count-roll` 确认结果 → `run-counters` 或轻量光效 → 不弹全屏遮罩、不打断下一步。
- **物理交互展示**：`tape-picker` 甩动选择 → `spring-order` 磁吸排序 → `sling-send` 蓄力发射，用同一套惯性 / 吸附 / 蓄力语汇讲一个操作链，收束仍只留一个 `.sc-btn-primary`。
- **光谱 / 玻璃视觉**：`prism-split` 展开光谱 → `acrylic-orbit` 或 `vinyl-scrub` 做玻璃质感主体 → `swatch-fan` / `wave-fader` 提供色彩与液体反馈；霓虹背景用 `--ex-grad-neon-bg`，收束仍是一个主按钮。

## Do's and Don'ts

**Do**

- Do 在 `html` 上显式写 `data-surface="expressive"`，并且只对白名单场景启用。
- Do 先查本仓库 `expressive/vendor/` 与上游库有没有现成组件；没有再加，不手搓复杂微交互。
- Do 用核心 `.sc-*` 组件搭业务内容，表现层只负责舞台、排版与令牌。
- Do 保持同屏一个主按钮、最多 3 个主动动效组件（演示/汇报 4 个）、每屏一个视觉焦点。
- Do 为每个组件标注来源与许可，DawnUI 目录保持隔离；商用项目改从 `xiaxia/` 与 `uiverse/` 取 MIT 组件（32 件）。
- Do 用 `--ex-neon-*` / `--ex-spectrum` / `--ex-grad-neon-bg` / `--ex-glow-neon-*` 取霓虹与光谱光感，浅色底渐变字用 `--ex-grad-spectrum-ink`；正文对比度仍 ≥ 4.5:1。
- Do 验证 320 / 390 / 1280 与浅色 / 深色 / 大字组合，无横向滚动、无文字裁切。
- Do 保留 `prefers-reduced-motion` 降级与键盘可达性；上游组件保留其内置检查。
- Do 交付前跑 `node scripts/check-expressive.mjs` 并打开 `showcase.html` 实际点按验证。

**Don't**

1. Don't 把 `--ex-*` 写进核心 `tokens.css` / `soft-card.css`，或让核心引用表现层。
2. Don't 在业务表单、设置、列表、结算页面使用表现层组件。
3. Don't 用无视用户操作的无休止循环、常驻漂浮、呼吸、旋转光球、假倒计时吸引注意；用户触发的物理滑行自然衰减到静止不算循环。
4. Don't 用动效掩盖加载失败、错误或缺失内容；错误仍走核心 `alert-soft` + `alert-ink`。
5. Don't 编造指标、销量、评价、倒计时或假社会证明来做数字动效。
6. Don't 在 `expressive.css` 里写死 hex / rgb / hsl、圆角 / 字号 / 动效字面量；一律走 `var(--ex-*)` / `var(--ui-*)`（霓虹与光谱色只定义在 `expressive-tokens.css`）。
7. Don't 把 DawnUI 代码复制进核心、MITNC 目录或商业交付；非商业目录必须保留 `Required Notice` 与 `LICENSE.md`。
8. Don't 删除夏夏组件的 `LICENSE.txt` / README；再分发保留 MIT 版权行。
9. Don't 在表现层另起一套按钮、输入框、标签或卡片；复用 `.sc-*`。
10. Don't 让动效阻止点击、键盘操作或返回；`prefers-reduced-motion` 下必须直接到终态。
11. Don't 跨轨混用曲线与时长：核心用 `--ui-*`，表现层 CSS 用 `--ex-*`，不在一个自绘组件里混算；上游物理组件自带的弹簧 / 惯性参数属其内部实现，不视为混轨。
12. Don't 在安卓端引入第三方动效库 / CDN；WebView 复用同一份文件，Compose 用 `DSExpress.kt`。

## Platform & Android

- **网页 / Android WebView**：同一份 `showcase.html` 与 `expressive/vendor/` 直接复用；iframe 本地加载，无外部请求；壳层开启硬件加速、保留 `viewport-fit=cover` 与安全区。
- **Compose 原生**：`DSExpressMotion`（5 时长 + 3 曲线 + 错峰 70ms）与 `DSExpressSpring`（response 0.42 / damping 0.68；叠卡 0.50 / 0.85）映射到 `androidx.compose.animation.core`。
- **性能降级**：中低端机同屏组件减到 1 个、关闭环境光、保留一次性的状态反馈；不在长列表里放多个 canvas 组件。
- **返回与焦点**：iframe 内组件不拦截系统返回；弹层类展示仍用核心 `.sc-sheet` 与 `window.dsBack()`。

## License Boundary

- 表现层代码（`expressive-tokens.css`、`expressive.css`、文档、嵌入壳）与本仓库核心同为 MIT + MITNC。
- `expressive/vendor/dawnui/` 为 **PolyForm Noncommercial 1.0.0**：仅限非商业用途，商业项目需删除或取得作者授权；保留 `Required Notice: Copyright 2026 清晨方白晓 (Fang Baixiao in the morning)` 与 `LICENSE.md`。
- `expressive/vendor/xiaxia/` 为 **MIT**：可商用，再分发保留各自 `LICENSE.txt`。
- Stringers（MIT）只贡献弹簧数值；DawnUI / 夏夏 / Uiverse 的源码与素材不入核心层。

## Usage Notes

1. 读取顺序：本文件 → `expressive-tokens.css` → `references/expressive.md`（落地步骤与提示词）→ `expressive/vendor/README.md`（现成组件与许可）。
2. 启用：先引 `tokens.css`、`soft-card.css`，再引 `expressive-tokens.css`、`expressive.css`；在 `html` 上加 `data-surface="expressive"`。
3. 换主色：只改核心 5 个主色值并重跑 `node scripts/contrast.mjs`；表现层光感自动跟随。
4. 新增上游组件：放入 `expressive/vendor/<项目>/` 并保留许可，更新 `THIRD-PARTY-NOTICES.md` 与 `expressive/vendor/README.md`，再跑校验。
5. 修改令牌：同步 `expressive-tokens.css`、`android/DSExpress.kt`、`showcase.html` 相关类，并跑 `node scripts/check-expressive.mjs` 与 `node --test`。
6. 可对照 `node scripts/check-expressive.mjs` 的 8 项检查理解边界：令牌、隔离、样式字面量、作用域与减弱动态、showcase、许可、安卓、文档。
