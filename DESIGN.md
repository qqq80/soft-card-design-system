---
version: alpha
name: Soft Card
description: "网页与安卓共用的柔和卡片设计系统：暖灰底、纯白 28 圆角卡片、单一雾靛蓝主色、毛玻璃悬浮胶囊；4px 网格、四档圆角、三条缓动曲线，动效只动 transform 与 opacity。"
---

# Soft Card · 柔和卡片设计系统

> 格式：Google DESIGN.md（alpha）。YAML 是规范值，正文是意图与用法。
> 唯一数值来源：仓库根目录 `tokens.css`（74 条 `--ui-*` 变量，浅色 / 深色 / 大字）。本文件与其保持一致，并由 `npx @google/design.md lint DESIGN.md` 与 `node scripts/check-tokens.mjs` 校验。
> 配套：`SKILL.md`（AI 入口）、`references/`（分册）、`android/DSTheme.kt`（安卓映射）、`references/prompts.md`（提示词模板）。

## Overview

**定位**：为工具类、记录类、内容类产品提供一套从网页到安卓都通用的界面语言。视觉基因只有一套——**浅灰底 + 纯白大圆角卡片 + 单一强调色 + 毛玻璃悬浮胶囊**；换项目时只换一组主色（5 个值），其余全部沿用。

**三条公理**

1. **留白优先，卡片浮起**：浅灰底上只放纯白 28 圆角卡片，不描边、不重投影；用 12px 间距与留白分组，而不是靠线和框。
2. **主色是唯一的强调色**：文字用墨色；交互与正向反馈只用一个主色。`primary` 只做图形与图标，`primary-strong` 才承载文字与主按钮底，`primary-soft` 做选中浅底。金色只用于荣誉 / 提示，暖色只用于警示与错误。
3. **动效只解释因果**：元素从哪来、到哪去、什么被选中。不做循环装饰、不做与操作无关的表演；全部可被 `prefers-reduced-motion` 一键关闭。

**气质锚点**：Linear / Vercel / Stripe 的克制（单一强调色、近零阴影、清楚的字阶）× Miuix 式柔和卡片（大圆角、悬浮胶囊、按压回弹）。共同点：有彩色 ≤ 2 种、圆角 ≤ 4 档、时长 ≤ 8 档、同屏字重以 400 / 600 / 700 / 800 为主。

**Atmosphere（给生成模型的语义描述）**：在一张暖浅灰的纸面上摞着纯白大圆角卡片，信息靠留白与字重分层，不靠描边和投影；全屏只有一个强调色，出现在按钮、选中态与图形上；悬浮层是一枚磨砂玻璃胶囊。氛围是安静、克制、可信，不是炫酷或高饱和。为 AI 生成新界面时先复述这段气质再给数值；颜色按角色描述——`bg` 暖浅灰纸面、`surface` 纯白卡片、`primary-strong` 主按钮与强调文字、`primary` 图形与图标、`primary-soft` 选中浅底、`ink-2` / `ink-3` 次要与辅助文字。

**它不是什么**：不是紫黑渐变，不是霓虹发光，不是玻璃拟态卡片，不是每个区块套一层卡片的仪表盘，不是直角紧凑的后台表格风格。

**跨端策略**：令牌、组件外观、动效曲线两端 100% 相同（网页用 `--ui-*`，安卓用 `android/DSTheme.kt`）；只在平台交互（返回键、安全区、系统字体缩放、深色同步）上分化，见 [Platform Interaction Matrix](#platform-interaction-matrix)。

## Colors

**一套语义令牌，两种模式**：浅色为默认（YAML 顶层值）；深色由 `colors.dark.*` 覆盖，只换值不换名、不重写组件样式。安卓端深浅两套色值写在 `android/DSTheme.kt`，由 `scripts/check-android.mjs` 校验一致。

**主色五件套**（换主色只改这 5 个）

- `primary`：图形、图标、装饰、开关轨道（浅色下对白底 4.45:1，**不承载正文**）。
- `primary-strong`：主色文字、主按钮底、选中标签底（对 `surface` 6.86:1）。
- `primary-2`：渐变起点、焦点外框、图表次级。
- `primary-soft`：选中底、图标底、横幅底（与 `primary-strong` 文字 5.79:1）。
- `on-primary`：主色底上的文字（浅色 `#FFFFFF`，深色取深墨 `#0A1420`）。

**状态色分工**：`gold` / `gold-ink` 只做荣誉与提示；`warn` / `warn-ink` 与 `alert-soft` / `alert-ink` 只做警示、失败、错误；`info` 只做中性提示；`heat-0…4` 只表示数量 / 程度（0 空 → 4 满，`heat-4` 与 `primary-strong` 同值）。状态色不得当装饰色，也不得作为第二个品牌色。

**对比度硬约束**：正文级文字 ≥ 4.5:1；图形、图标、焦点环 ≥ 3:1；不透明度低于 60% 的颜色不得用于文字。54 对已校验（浅 / 深各 27 对，`node scripts/contrast.mjs`）。

**遮罩**：`overlay` 浅色 `rgba(16,20,26,.38)`、深色 `rgba(0,0,0,.55)`，只用于弹层 / 二级页遮罩，可叠 `backdrop-filter: blur(8px)`；不用于卡片或正文。

**深色策略**：表面是带绿相的墨色而不是纯黑（页面 `#0F1210`、卡片 `#1A1E1C`）；主色提亮（`#8CBCDF`），`on-primary` 反转为深墨；层级靠底色差与加深的阴影，不靠描边。

```yaml
colors:
  # ── 浅色（默认）──
  bg: "#F4F6F5"               # 页面底色
  bg-soft: "#ECF1EE"          # 顶部径向渐变起点、舞台底
  surface: "#FFFFFF"          # 卡片、弹层、胶囊底、选中项
  surface-muted: "#F2F5F3"    # 分段槽、次按钮、标签、输入框
  line: "#E6ECE8"             # 列表分隔线、开关轨道
  line-strong: "#D2DBD6"      # 弹层把手、更明显的分隔
  ink: "#151916"              # 标题、正文、主数字
  ink-2: "#4B574F"            # 正文说明、次按钮文字
  ink-3: "#67736C"            # 副标题、角标、未选中项、占位符
  primary: "#3E7CB1"          # 图形、图标、装饰（不承载正文）
  primary-2: "#7FA9D1"        # 渐变、图表次级、焦点底
  primary-strong: "#2A5D8F"   # 主色文字、主按钮底、选中标签底
  primary-soft: "#E3EDF6"     # 选中态浅底、图标底、横幅底
  on-primary: "#FFFFFF"       # 主色底上的文字
  gold: "#C69B52"             # 荣誉、会员、提示图形
  gold-ink: "#82612B"         # 金色文字
  warn: "#C9715B"             # 警示图形、图标
  warn-ink: "#A34B35"         # 警示文字
  info: "#3E6F82"             # 中性提示
  focus: "#2A5D8F"            # 焦点环、输入聚焦描边
  heat-0: "#EEF1F4"           # 强度色阶 0（空）
  heat-1: "#D7E4EF"           # 强度色阶 1
  heat-2: "#B3CCE2"           # 强度色阶 2
  heat-3: "#7FA9D1"           # 强度色阶 3
  heat-4: "#2A5D8F"           # 强度色阶 4（满）
  alert-soft: "#F4DFD9"       # 异常、失败、错误浅底
  alert-ink: "#A34B35"        # 异常、失败、错误文字
  knob: "#FFFFFF"             # 开关圆点等中性小件
  overlay: "rgba(16, 20, 26, 0.38)"

  # ── 深色覆盖（同名令牌，只换值）──
  dark:
    bg: "#0F1210"
    bg-soft: "#141816"
    surface: "#1A1E1C"
    surface-muted: "#232825"
    line: "#2A302D"
    line-strong: "#363E3A"
    ink: "#F0F2F1"
    ink-2: "#A7B2AC"
    ink-3: "#8B9690"
    primary: "#8CBCDF"
    primary-2: "#A9CFE9"
    primary-strong: "#8CBCDF"
    primary-soft: "#1C2C3A"
    on-primary: "#0A1420"
    gold: "#D8B475"
    gold-ink: "#D8B475"
    warn: "#E08B76"
    warn-ink: "#E08B76"
    info: "#82BCCD"
    focus: "#A9CFE9"
    heat-0: "#20242A"
    heat-1: "#263442"
    heat-2: "#2E4860"
    heat-3: "#3E6C95"
    heat-4: "#8CBCDF"
    alert-soft: "#4C312C"
    alert-ink: "#E89A86"
    knob: "#FFFFFF"
    overlay: "rgba(0, 0, 0, 0.55)"
```

**规则**

- 颜色一律写 `var(--ui-*)`，组件与页面样式不出现 hex / rgb / hsl 字面量；阴影允许用 `color-mix` 从令牌派生。
- 有彩色（主色、金、暖、蓝）面积 ≤ 全屏 5%；同屏有彩色种类 ≤ 2（状态色只在状态出现时计数）。
- 禁止：紫黑渐变、霓虹描边、彩色投影、玻璃拟态卡片、用 `primary` 中明度写正文、深色下用纯黑 `#000` 当页面底。
- 深色只覆盖令牌（`[data-theme="dark"]` 或 `@media (prefers-color-scheme: dark)`），不为深色单写组件样式；安卓禁止 `setForceDark` 强制反色。

## Typography

**字体栈**：`--ui-font-sans`（系统无衬线：`-apple-system, BlinkMacSystemFont, "PingFang SC", "HarmonyOS Sans SC", "Noto Sans SC", "Microsoft YaHei", sans-serif`）；等宽 `--ui-font-mono` 只用于代码、ID、角标。不引入第三方字体。

**字阶**：只使用下列档位；最小 12px，唯一例外是底栏页签标签 11px（`--ui-fs-micro`）。数字加 `font-variant-numeric: tabular-nums`；长文本允许换行或单行省略（仅副文案），不允许撑破卡片。

```yaml
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif"
    fontSize: 38px
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: -0.02em
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: -0.015em
  subhead:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif"
    fontSize: 23px
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: -0.015em
  h2:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif"
    fontSize: 17px
    fontWeight: 800
    lineHeight: 1.4
    letterSpacing: 0em
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0em
  row:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: 0em
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: 0em
  caption:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0em
  overline:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 0.02em
```

**规则**

- 字重只用 400 / 600 / 700 / 800；不用 300（发虚），不用 900。
- 页面大标题 38px / 800 / 1.12 / -0.02em；二级页标题 23px / 800 / 1.2；小节标题 17px / 800；卡片内标题 15px / 800；列表主文案 15px / 600，副文案 12px `ink-3`；按钮 15px / 700（次按钮 13px / 600）。
- 中文标题字距为 0（负字距只用于拉丁字母与数字）；全大写拉丁分组标签可用 0.08em。
- 正文行高 1.6，说明文字 1.55，辅助 1.5；行高用倍数，不用固定 px。
- 大字模式 `html[data-bigfont]` 只放大 8 个 `--ui-fs-*` 令牌约 15%（38→40、28→32、23→26、17→19、15→17、13→15、12→13.5、11→12），不改圆角、间距、图标与底栏高度。
- 数字大号展示：核心大数字 64px / 800 / 0.92 / -0.045em（建议值，窄屏或大数字溢出时降到 48px）。

## Layout

**栅格与内容列**：单列内容列，`max-width: var(--ui-content-max)`（520px），左右留白 `var(--ui-gutter)`（16px）；宽屏 > 520px 内容列居中，不新增侧栏或顶栏导航；> 768px 可做 2 列卡片，间距仍 12。

**间距节奏**：4px 网格，只用 4 / 8 / 12 / 16 / 20 / 24 / 32 / 40。页面骨架 = `.sc-page`（径向渐变背景）→ `.sc-wrap`（内容列）→ `.sc-head`（大标题 + 副标）→ 多张 `.sc-card` → `.sc-tabbar`（悬浮底栏）。

| 位置 | 值 |
|---|---|
| 页头到第一张卡片 | 8–12 |
| 卡片与卡片 | 12 |
| 卡片内边距 | 16 20（紧凑 16） |
| 小节标题到内容 | 4–8 |
| 区块之间（不同主题的卡片组） | 24 |
| 相邻可点元素 | ≥ 8 |
| 页面底部留白（给底栏） | 96 |

**触控**：可点区域 ≥ 44×44（`--ui-tap-min`）；列表项最小高 62（`--ui-row-min` 48 为下限）；主要按钮高 48；安卓端主要操作建议 ≥ 48。

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  2xl: 24px
  3xl: 32px
  4xl: 40px
  gutter: 16px
  content-max: 520px
  tap-min: 44px
  row-min: 48px
```

**断点**：≤ 360px 卡片内边距收紧到 16、标题允许两行；361–520 默认；> 520 内容列居中；> 768 可两列卡片；页面本身禁止横向滚动（表格可包 `overflow-x: auto`）。

### 两级收纳与语义骨架（B1–B5）

对照 Material 3「重要性线索 / 相关同级项成组 / 语义与视觉顺序一致」筛选，**不采纳** M3 nav rail / drawer 的组件形态（当前单列 520px + 3–5 项胶囊底栏不增侧栏顶栏）。目标是把 AI 生成页从「组件平铺长卷」拉回「两级收纳」：

- **B1 两级上限**：最多两级——一级 = 页面标题 + 2–5 个主题分区 / `.sc-card`；二级 = 分区内条目、折叠区、`.sc-sheet` 或 `.sc-subhead` 二级页。不允许三级以上子页链；一级超过 5 个分区必须按主题合并或拆为二级页，禁止几十个小组件无分组顺次排成一张长卷。
- **B2 一级收纳单元**：每张卡片只承载一个同级主题，内部按「标题 → 说明 → 内容 → 操作」排序；同主题条目成组（`.sc-list` + `.sc-row` 或 `surface-muted` 区块），不同主题组间留 24。沿用「卡片不描边、不嵌套卡片」，二级内容用 `surface-muted` 内嵌区或分隔线。
- **B3 二级收纳动作**：查看 / 编辑 / 确认 / 明细类动作收进 `.sc-sheet` 或二级页，不在一级首屏平铺按钮矩阵；一屏仍只保留一个 `.sc-btn-primary`，其余为行内操作或 `.sc-btn-ghost`；弹层只完成一层任务，不作整页阅读容器。
- **B4 语义骨架与视觉顺序一致**：每页唯一 `<h1>`、一个 `<main>`，标题按 `h1 → h2 → h3` 不跳级；多视图单文件应用在同一时刻只暴露一个活跃 `<h1>`（隐藏视图用 `hidden` / `aria-hidden="true"`，其余页签标题由导航按钮或 `<h2>` 承担）；每个 `<section>` 带标题或 `aria-label`；DOM 顺序 = 视觉阅读顺序，不得靠 CSS 重排改变语义次序。页面可声明 `data-page-level="1|2"` 与 `data-parent`，供深链祖先栈与返回链校验（见 `references/android.md › 返回键约定`）。
- **B5 视觉层级只用既有令牌**：主次仅由字阶（38 / 23 / 17 / 15）、表面底色差（`surface` / `surface-muted` / `primary-soft`）与卡片阴影表达，不新增强调色、描边或投影；主操作放在内容末尾或吸底可达区。自检：「去掉背景色和阴影后，仍能一眼读出主次」。
- **B6 交互语义随视觉一起生成**：视觉对齐不等于控件可用。原生 `<button type="button">` / `<a href>` 优先，禁止 `<div onclick>` 或无 `href` 的伪链接；图标按钮必带 `aria-label`；弹层标 `role="dialog"` + `aria-modal="true"` + `aria-labelledby`（或 `aria-label`）；表单控件配可见 `<label for>` 或 `aria-label`，仅 `placeholder` 不算；`role="tab"` 同步 `aria-selected`、非原生 `role="switch"` 同步 `aria-checked`；步进器容器 `role="group"` + 输入 `role="spinbutton"` 与 `aria-valuemin/max/now` 随值同步；不用正数 `tabindex`，隐藏视图用 `hidden` 退出语义树与焦点顺序（不得只加 `aria-hidden="true"` 仍可聚焦）。交付前跑 `node scripts/check-semantics.mjs <页面.html>` 并结合读屏复核（见 `references/accessibility.md › 语义与状态`）。

**组件样板 / 展台例外**：仅用于陈列多种控件的页面可在 `<main>` 声明 `data-hierarchy-mode="catalog"` 豁免一级卡片数量与平铺提示，仍须满足语义骨架与叠层清单校验；业务页面不得声明该模式。

## Elevation & Depth

**原则**：阴影只用来区分「卡片 / 浮层」与底色，全部为中性单层柔影；不用彩色阴影，不做 hover 上浮，不叠两层以上阴影。深色下降饱和度并加深阴影，不补白描边（玻璃胶囊除外）。

| 令牌 | 浅色值 | 深色值 | 用途 |
|---|---|---|---|
| `--ui-shadow-sm` | `0 2px 8px rgba(16,20,26,.04)` | `0 2px 8px rgba(0,0,0,.22)` | 小件：分段选中、返回按钮、主题按钮、开关圆点 |
| `--ui-shadow-card` | `0 1px 2px rgba(16,20,26,.02), 0 10px 30px rgba(16,20,26,.05)` | `0 1px 2px rgba(0,0,0,.22), 0 10px 30px rgba(0,0,0,.24)` | 静态卡片、列表（唯一允许的卡片阴影） |
| `--ui-shadow-md` | `0 10px 30px rgba(16,20,26,.06)` | `0 10px 30px rgba(0,0,0,.30)` | 悬浮层、轻量浮层 |
| `--ui-shadow-lg` | `0 20px 50px rgba(16,20,26,.14)` | `0 20px 50px rgba(0,0,0,.50)` | 弹层、浮层卡片 |
| `--ui-glass-shadow` | `0 8px 28px rgba(16,20,26,.12), 0 0 0 1px color-mix(in srgb, var(--ui-line) 70%, transparent)` | `0 8px 28px rgba(0,0,0,.5), 0 0 0 1px rgba(255,255,255,.06)` | 悬浮底栏、顶栏胶囊（自带 1px 玻璃边） |
| 主按钮柔影 | `0 10px 22px color-mix(in srgb, var(--ui-primary) 28%, transparent)` | 同式 | 只给 `.sc-btn-primary` |

**层级 `z-index`** 只用七档：`--ui-z-base:0`、`--ui-z-raised:1`（底栏按钮压在指示器上）、`--ui-z-sticky:10`（吸顶条 / 顶栏胶囊）、`--ui-z-tabbar:20`、`--ui-z-overlay:40`、`--ui-z-modal:50`、`--ui-z-toast:60`。禁止 `z-index: 9999`。

**玻璃模糊**：`backdrop-filter` 只用于底栏（blur 22px + saturate 1.5）、顶栏胶囊（blur 20px + saturate 1.5）、弹层遮罩；卡片、列表、内容区不使用。

## Shapes

**四档圆角**：全局只用 12 / 16 / 28 / 999（圆形用 50%）；按钮、标签、分段、开关、步进器、底栏走 999，内嵌组件与输入框 16，图标底 12，卡片 / 弹层 / 横幅 / 列表 28。不允许自行发明 6 / 10 / 14 / 18 / 20 / 22 / 24 / 32 等值。

| 令牌 | 值 | 适用范围 |
|---|---|---|
| `sm` | 12px | 行内图标底 `.sc-r-ico`、小徽章、check 方块 |
| `md` | 16px | 内嵌小组件、输入框 `.sc-input`、输入聚焦外框 |
| `lg` | 28px | 卡片、列表容器、横幅、底部弹层上两角 |
| `full` | 999px | 按钮、标签、徽标、分段、开关、步进器槽与按钮、底栏、顶栏胶囊、头像 |

**嵌套同心**：内层圆角 = 外层圆角 − 内外边距（例：卡片圆角 28、内边距 16–20 → 内部图片 / 区块取 12）。同一层级的按钮、输入框、卡片必须使用相同圆角。

```yaml
rounded:
  sm: 12px
  md: 16px
  lg: 28px
  full: 999px
```

## App Icon（应用启动图标）

**核心原则**：启动图标是品牌面，不是 UI 的一角——**不拿 `primary` 满铺当底色**。主色只出现在图形上，「浅底 + 主色图形」才与本规范「浅灰底 + 白卡 + 单一强调色点缀」的气质一致。AI 打包 / 生成图标时默认采用以下配方，不要把界面里的主按钮底当成图标底：

| 层 | 配方 | 说明 |
|---|---|---|
| 底色 | `--ui-bg`（#F4F6F5，深色 #0F1210）或 `--ui-bg-soft`（#ECF1EE） | 禁止 `primary` / `primary-strong` 满铺；可带 1px `--ui-line` 描边 |
| 图形 | `--ui-primary-strong`（#2A5D8F，深色 #8CBCDF）或 `--ui-primary` | 单色粗线条、圆角端点、简单符号 / 首字母，与 12px 图标底圆角呼应 |
| 层次（可选） | `--ui-bg-soft` 垫底 + 白色 12px 圆角卡 + 主色图形 | 「卡上卡」，复刻组件层级，最像本规范 |

- **禁止**：主色 / 渐变满铺底、彩色玻璃拟态、emoji 直接当图形、多色堆叠。
- **Android adaptive icon**：`ic_launcher_background` 用 `#F4F6F5`（night `#0F1210`），`foreground` 与 `monochrome` 共用同一主色矢量图形，本体居中、缩进 safe zone（约 66/33%）；day / night 资源区分深浅。
- **PWA**：manifest 图标同配方；512×512 必须附 `maskable` 版本，图形占 60–70%，四角留安全边。
- 换主色后图标只跟着换 `primary-strong` / `primary` 两处，底色永远取中性 `bg` 系（见 `references/tokens.md › 换主色的算法`）。

## Motion & Micro-interaction

**原则**：动效只解释因果；全部可被 `prefers-reduced-motion: reduce` 关闭。减弱动态分三档：位移 / 视差 / 3D / 循环属于必须移除的 Tier 1，纯透明度、颜色过渡属于可保留的 Tier 3（需在 reduce 块内显式写回且 ≤ 200ms）。分档细则见 `references/motion.md › 减弱动态分三档`。**只动 `transform` 与 `opacity`**，不动 `width` / `height` / `top` / `left`（底栏指示器的 `left` / `width` 是唯一历史特例，新项目优先用 `translateX`）。

**三条曲线**（`--ui-ease-*`，开源出处见 `references/motion.md`）

| 名称 | 令牌 | 曲线 | 开源出处 | 用途 |
|---|---|---|---|---|
| 标准 | `--ui-ease-standard` | `cubic-bezier(0,0,0,1)` | Fluent 2 `curveDecelerateMid` = M3 `StandardDecelerate` | 默认：位移、淡入淡出、内容切换、页切换、卡片入场、底栏指示器、底部弹层、折叠展开 |
| 强调缓出 | `--ui-ease-emphasized` | `cubic-bezier(.05,.7,.1,1)` | Material 3 `EmphasizedDecelerate` | 整页级滑入（二级页）、长位移面板（弹层上滑） |
| 弹性 | `--ui-ease-spring` | `cubic-bezier(.5,.75,.75,1.25)` | Open Props `--ease-elastic-out-1` | 按压松手回弹、开关圆点、图标弹一次、折叠箭头（过冲 6.5%） |

**五档时长**（`--ui-dur-*`，对应 Fluent 2 命名档 / M3 时长档）：按压 `.1s`、轻过渡 `.2s`、页切换 / 内容切换 `.3s`、松手回弹 / 指示器 / 开关 / 二级页 `.4s`、卡片入场 / 图标选中 / 底部弹层 `.5s`。

**允许 / 禁止**

- 允许：`transform: scale()`、`translateX/Y`、`opacity`、`rotate`（仅折叠箭头）；单次播放的 `@keyframes`（图标选中弹一次）。
- 禁止：`width` / `height` / `top` / `left` / `margin` / `padding` / `font-size` 过渡；无限循环的呼吸、漂浮、发光；错误抖动、闪烁、倒数脉冲；同一动作叠加两种以上效果。
- 卡片入场只播一次（切页不重播）；错峰 ≤ 5 项、间隔 45ms（延迟间隔，写作 `transition-delay: calc(var(--i) * 45ms)`，不算时长档）；离屏或隐藏页 `animation-play-state: paused`。

```yaml
motion:
  press:
    duration: 100ms
    delay: 0ms
    timingFunction: "cubic-bezier(0, 0, 0, 1)"
  fast:
    duration: 200ms
    delay: 0ms
    timingFunction: "cubic-bezier(0, 0, 0, 1)"
  rebound:
    duration: 400ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.5, 0.75, 0.75, 1.25)"
  indicator:
    duration: 400ms
    delay: 0ms
    timingFunction: "cubic-bezier(0, 0, 0, 1)"
  content-switch:
    duration: 300ms
    delay: 0ms
    timingFunction: "cubic-bezier(0, 0, 0, 1)"
  page:
    duration: 300ms
    delay: 0ms
    timingFunction: "cubic-bezier(0, 0, 0, 1)"
  subpage:
    duration: 400ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.05, 0.7, 0.1, 1)"
  sheet:
    duration: 500ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.05, 0.7, 0.1, 1)"
  card-enter:
    duration: 500ms
    delay: 0ms
    timingFunction: "cubic-bezier(0, 0, 0, 1)"
```

**减弱动态**（必须实现）：`@media (prefers-reduced-motion: reduce)` 下关闭所有位移、缩放回弹与错峰动画，只保留必要的透明度变化（`soft-card.css` 已在 `.sc` 作用域内置）。安卓 Compose 端读系统动画倍率（`ANIMATOR_DURATION_SCALE = 0`）时直接切到终态。

## Voice & Content Strategy

- **语气**：克制、平实、不制造焦虑。不催促、不感叹、不卖萌；不用 emoji 与「🚀✨」类符号。
- **按钮**：动词 + 结果（「保存修改」「添加记录」「删除这一条」）；禁止「确定 / 提交 / OK / 是」这类无结果语义的文案。主按钮 ≤ 8 汉字（移动 ≤ 6），Toast ≤ 16 汉字，标题 ≤ 24 汉字，说明 ≤ 40 汉字 / 行、最多 2 行。
- **错误**：说明发生了什么 + 下一步怎么办；用 `alert-soft` + `alert-ink` 或横幅，不用刺眼正红、感叹号、大叉；不弹窗打断可恢复的错误。
- **空态**：一句说明 + 一个主要操作；不用大插画或表情占满首屏。
- **数字与单位**：数字用等宽数字（`tabular-nums`），千分位逗号；日期 `2026-12-26`，时间 `14:30`；相对时间仅用于 7 天内（「3 分钟前」）。
- **标点**：中文用全角标点；数字与中文单位不空格（3 项、12 个），数字与拉丁单位空格（16 px、2.4 GB）。
- **确认**：破坏性操作写清对象与数量（「删除 3 条记录」）；能撤销的删除优先「移除 + 8s 撤销 Toast」。

## Components

以下为两端共用的视觉定义，Web 实现见 `soft-card.css`（`.sc` 作用域），安卓见 `android/DSTheme.kt` 与 `references/android.md`。所有交互元素必须具备：默认 / 按下（或 hover）/ `:focus-visible` / 禁用 / 加载中（适用时）。**组件只引用语义令牌，不写新色值。**

```yaml
components:
  button-primary:
    backgroundColor: "{colors.primary-strong}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    height: 48px
    padding: 12px
  button-primary-active:
    backgroundColor: "{colors.primary-strong}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
  button-ghost:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    height: 44px
    padding: 12px
  button-warn:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.warn-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    height: 48px
    padding: 12px
  chip:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: 8px
  chip-selected:
    backgroundColor: "{colors.primary-strong}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: 8px
  badge:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary-strong}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: 8px
  badge-gold:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.gold-ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: 8px
  badge-warn:
    backgroundColor: "{colors.alert-soft}"
    textColor: "{colors.alert-ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: 8px
  banner:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary-strong}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: 12px
  seg:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.ink-3}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: 4px
  seg-active:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary-strong}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: 4px
  switch-off:
    backgroundColor: "{colors.line}"
    rounded: "{rounded.full}"
    height: 24px
  switch-on:
    backgroundColor: "{colors.primary}"
    rounded: "{rounded.full}"
    height: 24px
  input:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    height: 48px
  stepper:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    height: 48px
    padding: 4px
  stepper-button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary-strong}"
    rounded: "{rounded.full}"
    height: 40px
  stepper-input:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.full}"
    height: 40px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: 16px
  list:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
  list-row:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.row}"
    height: 62px
  sheet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.h2}"
    rounded: "{rounded.lg}"
    padding: 12px
  tabbar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-3}"
    typography: "{typography.overline}"
    rounded: "{rounded.full}"
    height: 64px
  tabbar-active:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary-strong}"
    typography: "{typography.overline}"
    rounded: "{rounded.full}"
    height: 46px
  toppill:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    height: 36px
  link:
    textColor: "{colors.primary-strong}"
    typography: "{typography.label}"
```

| 组件 | 类与规格 | 状态 / 禁止 |
|---|---|---|
| 主按钮 | `.sc-btn-primary`：高 48、胶囊圆角、内边距 0 24、15px / 700、`primary-strong` 底 + `on-primary` 字、主色柔影 | 按下 `scale(.95)` 0.10s、松手 0.40s 回弹；一屏只能有一个；禁用 `opacity:.45` 且 `cursor:not-allowed` |
| 次按钮 / 危险按钮 | `.sc-btn-ghost` 高 44 胶囊（透明热区 48）、内边距 0 20、`surface-muted` 底 + `ink-2` 字；`.sc-btn-warn` 高 48 胶囊、内边距 0 16、`warn-ink` 字 | 危险按钮不用满屏红色；禁用同主按钮 |
| 标签 / 徽标 / 横幅 | `.sc-chip`（选中 `.on`）、`.sc-badge`（`.gold` / `.warn`）、`.sc-banner` | 标签 2–8 个，可换行；横幅只做「告知 + 一个动作」 |
| 分段 / 开关 / 输入 | `.sc-seg`（2–4 项，选中 `surface` 底 + `shadow-sm`）；`.sc-switch`（42×24、透明热区 48×48、`role="switch"` + `aria-checked`）；`.sc-input`（无边框、`surface-muted` 底、圆角 16、内边距 12 16、聚焦 2px `primary-2`） | 输入必须有可见标签或 `aria-label`；错误经 `aria-describedby` 关联；数字输入隐藏原生 spinner |
| 步进器 | `.sc-stepper`：高 48 胶囊槽（`surface-muted`、内边距 4、间隙 4）+ 两个 `.sc-step-btn`（40 圆、`surface` 底 + `primary-strong` 图标、`shadow-sm`、透明热区 44）+ `.sc-step-input`（48×40、数字 15 / 700 等宽居中、无边框底透明） | 输入 `role="spinbutton"` + `aria-valuemin/max/now`、`inputmode="numeric"`；按钮 `aria-label`；到上下限对应按钮 `disabled` 且去阴影补 `line` 描边（不只靠透明度）；失焦 / 回车夹紧，输入即时过滤非数字；↑↓ ±step、PageUp/PageDown ±10 step、Home/End 直达边界；按住 0.50s 后连发（0.20s → 0.10s，到限 / 移出 / 失焦即停，松手不额外跳步）；按压 `scale(.94)` + 内凹描边 0.10s、松手 0.40s `spring`，数值变化轻弹 0.20s（过冲 3% ≤ 6.5%） |
| 卡片 / 列表 | `.sc-card`（`surface`、28 圆角、`shadow-card`、内边距 16 20）；`.sc-list` + `.sc-row`（最小高 62、1px `line` 分隔） | 卡片不描边、不嵌套；行内 `34×34` 图标底 `.sc-r-ico`、右箭头 `.sc-chev` |
| 二级页头 | `.sc-subhead`：返回按钮 `.sc-back` 40×40 圆形 + 标题 23 / 800 + 副标 12 `ink-3` | 返回按钮必须有 `aria-label="返回"`；逐级返回 |
| 底部弹层 | `.sc-sheet`：`surface`、顶角 28、把手 36×4 `line-strong`、上滑 0.50s emphasized、遮罩 `overlay` 淡入 0.20s | 点遮罩 / `Esc` / 返回键可关；破坏性确认点遮罩不关；焦点移入并还原 |
| 悬浮底栏 | `.sc-tabbar`：高 64、圆角 999、`surface` 80% + blur 22px、`glass-shadow`；指示器 `.sc-tab-ind` 46 高、`primary-soft`，0.40s 标准曲线（无过冲） | 3–5 项，常驻不收缩、不隐藏、不改高度；选中图标弹一次（0.5s） |
| 顶栏胶囊 | `.sc-toppill`：主色圆点 6×6 + 13 / 700、`surface` 74% + blur 20px | 仅在滚动超过 120px 后出现，点击回顶；有弹层时不显示 |

## Do's and Don'ts

**必须做（Do）**

- Do 卡片放浅灰底，靠留白和 28 圆角分组；卡片间 12、卡内 16 20。
- Do 文字与按钮用 `primary-strong`，图标与图形用 `primary`，选中浅底用 `primary-soft`。
- Do 一屏只留一个 `.sc-btn-primary`；其余动作用次按钮或行内操作。
- Do 底部弹层与二级页从正确方向进场（底部上滑 / 右侧滑入），并能被返回键从最上层到最底层逐级关闭（灯箱 → 弹层/确认框 → 全屏展开层 → 子页 → 非首页页签）。
- Do 所有颜色走 `var(--ui-*)`，改主色只改 5 个值并重跑 `node scripts/contrast.mjs`。
- Do 状态齐全：默认 / 按下 / `:focus-visible` / 禁用 / 加载 / 空 / 错误；状态不只靠颜色。
- Do 触控热区 ≥ 44×44，相邻目标 ≥ 8；安卓主要操作 ≥ 48 高。
- Do 动效只用 `transform` / `opacity` 与 `--ui-dur-*` / `--ui-ease-*`，并实现 `prefers-reduced-motion`。
- Do 六种组合验收：浅 / 深 × 标准 / 大字 × 320px，无横向滚动、无文字裁切、底栏不遮主操作。
- Do 数字用等宽数字，文案说清对象与结果。
- Do 数字调节用 `.sc-stepper`（独立数字输入用 `.sc-input[type="number"]` 并隐藏原生 spinner）；到上下限禁用对应按钮（去阴影补静态描边，不只靠变淡），输入越界夹紧并同步 `aria-valuenow`；长按连发的等待与间隔从 `--ui-dur-*` 派生，到限、移出、失焦即停。

**AI 生成界面禁止行为清单（Don't，逐条硬约束）**

1. Don't 用紫黑 / 蓝紫 / 粉紫渐变做页面或卡片背景，或用霓虹描边、外发光、彩色投影、玻璃拟态卡片。
2. Don't 引入第二个强调色；金色只用于荣誉 / 提示，暖色只用于警示 / 错误，`heat-*` 只表示程度。
3. Don't 在组件或页面里写死 `#hex`、`rgb()`、`hsl()`；不要出现 `gray-500`、`slate-600` 这类原始色阶名。
4. Don't 混用圆角：卡片 / 弹层 / 横幅 28、内嵌组件与输入 16、图标底 12、按钮 / 标签 / 底栏 999；不要出现 6 / 10 / 14 / 18 / 20 / 22 / 24 / 26 / 32 等自造值。
5. Don't 用非 4px 网格的间距（5 / 6 / 10 / 13 / 14 / 18 / 22 / 26 / 30）；卡片间距固定 12，卡内 16 20。
6. Don't 给卡片加 1px 描边、重投影，或在卡片里再嵌套一张卡片（改用 `surface-muted` 区块或分隔线）。
7. Don't 在同一屏放两个 `.sc-btn-primary`；不要用 `primary`（中明度）当按钮底配白字（仅 4.45:1，低于正文级 4.5:1）。
8. Don't 用 `primary` 写正文，或用 `ink-3` 写长段说明；不透明度低于 60% 的颜色不得当文字色。
9. Don't 用刺眼正红、感叹号、大叉渲染失败；错误用 `alert-soft` + `alert-ink` 写原因与下一步。
10. Don't 做循环装饰动画（呼吸、漂浮、旋转光球）、错误抖动闪烁、倒数脉冲；加载指示除外且须受减弱动态控制。
11. Don't 动画 `width` / `height` / `top` / `left` / `margin` / `padding` / `font-size`；不要叠加两种以上效果。
12. Don't 用弹跳 / 过冲弹簧强调信息（过冲只允许在 `spring` 且峰值 ≤ 6.5%，仅用于按压松手与图标选中，且单次）；不要给页面切换「整页刷新式」重播入场。
13. Don't 让底栏随滚动收缩、隐藏或改变高度；滚动只影响顶栏页名胶囊（> 120px 才出现）。
14. Don't 用全屏转圈遮罩加载；空态不用大插画或 emoji 占满首屏。
15. Don't 用「确定 / 提交 / OK / 是」这类按钮文案；按钮、标题、Toast 不用 emoji。
16. Don't 用 placeholder 代替可见标签；不要把错误只染红而不写原因。
17. Don't 在按钮、标题、Toast、空状态里混用超过 3 档字重，或使用 300 / 900 字重、低于 12px 的字号（底栏标签 11px 例外）。
18. Don't 取消 `:focus-visible`（`outline: none` 而无替代），或把热区做到 44px 以下；不要拦截安卓系统返回直接退出，也不要在页面里自造 `dsBack` 以外的返回接口名。不要漏掉任一叠层（灯箱 / 弹层 / 确认框 / 全屏展开层 / 子页 / 非首页页签）的返回处理。
19. Don't 为深色模式重写组件样式或使用 `setForceDark` 强制反色；不要用纯黑 `#000` 当页面底。
20. Don't 在安卓端拦截用户字体缩放后随意放大（只切 `data-bigfont`）；不要出现横向滚动或让底栏遮住最后一张卡片。
21. Don't 用 `z-index: 9999`；只用七档层级令牌。
22. Don't 把弹层当整页阅读容器；不要点遮罩就关闭破坏性确认。
23. Don't 在单文件离线页面里引入外部字体、脚本、图标 CDN 或网络请求。
24. Don't 只做浅色模式就宣称完成；亮 / 暗、大字、320px 都要各看一次。
25. Don't 在组件样式里写死圆角 / 字号 / 间距 / 时长 / 曲线 / z-index；统一走令牌，`node scripts/check-css.mjs` 会拦截。
26. Don't 编造评分 / 用户数 / 销量 / 评价 / 徽章、造紧迫倒计时或隐藏会员 / 付费的关键费用；空数据就给空态说明，不为凑版面删真实功能。
27. Don't 用渐变文字、装饰性进度环、迷你趋势图或「大数字指标」盒代替真实内容；不用皇冠 / 钻石 / 闪光贴纸暗示 Pro。
28. Don't 为每一行列表都贴彩色圆角方块图标（`.sc-r-ico` 只给需要扫读区分的行）；不在每个标题上方叠 kicker / eyebrow 小标签。
29. Don't 用 emoji 当界面图标；统一一套线性图标，装饰图标 `aria-hidden="true"`。
30. Don't 在 JS 里裸写 `setTimeout` 毫秒数或把 rAF 回调时间戳与 `performance.now()` 混用；等待时长读 `--ui-dur-*`，补间时钟单一，`node scripts/audit.mjs --strict` 会提示。
31. Don't 把原生 `<input type="number">` 的上下 spinner 当步进器，或自己拼两个风格不一的加减按钮；数字步进统一用 `.sc-stepper`，原生数字输入隐藏 spinner（`appearance: textfield` + `::-webkit-*-spin-button`）。
32. Don't 让步进器允许越界或空值提交、到界限仍可点击或毫无反馈；失焦 / 回车夹紧到 `[min, max]`，到限按钮 `disabled` 且不只靠降透明度表达，按压 / 数值变化 / 边界都要有轻反馈并同步 `aria-valuenow` 与按钮可访问名；不用裸写毫秒数做连发。
33. Don't 把几十个小组件无分组地顺次平铺成一张长卷；一级主题分区 / `.sc-card` 不超过 5 个，每张卡片只承载一个同级主题，查看 / 编辑 / 确认类动作收进 `.sc-sheet` 或二级页（见 `DESIGN.md › 两级收纳与语义骨架`）。
34. Don't 生成三级以上子页链，或把二级详情塞进一级卡片；页面层级最多两级，返回链不含第三层子页。
35. Don't 省略 `<main>` 或 `<h1>`、不用裸 `div` 代替语义分组，不要让标题跳级（`h1 → h3`）或同屏出现多个活跃 `<h1>`；隐藏视图用 `hidden` / `aria-hidden="true"` 退出语义树，DOM 顺序必须与视觉阅读顺序一致；交付前跑 `node scripts/check-hierarchy.mjs <页面.html>`。
36. Don't 只对齐视觉令牌而剥空交互语义：不用 `<div onclick>` / 无 `href` 的伪链接冒充按钮，图标按钮、弹层、表单输入、页签 / 开关与步进器都要带对应 `role` / `aria-*` 并随状态同步；交付前跑 `node scripts/check-semantics.mjs <页面.html>`，并用 TalkBack / VoiceOver 复核（见 `DESIGN.md › 两级收纳与语义骨架` B6）。

## Platform Interaction Matrix

完整矩阵见 `references/platforms.md`，安卓配置见 `references/android.md`。速查：

| 场景 | 网页端 | 安卓 WebView 壳 | 安卓 Compose（可选） |
|---|---|---|---|
| 导航 | `.sc-tabbar` 胶囊 3–5 项；hash 可直达 | 壳不提供标题栏 / 底栏；安全区交给 CSS | 自绘胶囊底栏，高 64dp、圆角 999dp |
| 返回 | 浏览器返回 + `.sc-back`；`Esc` 关弹层 | 返回键 → `window.dsBack()`（唯一入口）：灯箱 → 弹层/确认框 → 全屏展开层 → 子页 → 非首页页签回首页，一级首页才退出 | `BackHandler` 逐级返回 |
| 长列表 | 骨架 `surface-muted`；300px 预取；「加载更多」 | 同网页；`overscroll-behavior-y: contain` | `LazyColumn` + 加载尾行 |
| 表单提交 | Enter 提交；提交中禁用且宽度不变；行内报错 | `adjustResize` 避让键盘；失败不弹原生 Alert | `imeAction` + `imePadding()` |
| 删除确认 | 优先撤销 Toast；不可恢复用 `.sc-sheet` + `.sc-btn-warn`，点遮罩不关 | 返回键等同取消 | `AlertDialog` 两按钮，`warnInk` 字 |
| 弹窗展示 | `.sc-sheet` 0.50s emphasized 上滑；遮罩 `overlay`；移焦还焦 | 返回键先关弹层；打开时锁页面滚动 | `ModalBottomSheet` 顶角 28dp |
| 底部操作栏 | 内容末尾主操作；吸底条高 56 + 安全区 | 底部留 96；用 `env(safe-area-inset-bottom)` | `Scaffold.bottomBar` + `navigationBarsPadding()` |
| 手势 | 只依赖点击 / 键盘；不做横滑关键操作 | 系统返回手势优先，不做横滑切页签；`touch-action: manipulation` | 下拉刷新、Sheet 拖拽；手势均有按钮替代 |

## AI Prompt Templates

完整可复制模板见 `references/prompts.md`。核心约束摘要：

**① 网页端**

```text
读取 SKILL.md、tokens.css、soft-card.css 与 references/ 相关分册。
只使用 var(--ui-*) 与 .sc-*，不写 hex / rgb。
先输出 3–6 行层级大纲（一级分区 + 二级内容 / 浮层 + 返回链），经确认后再落代码；最多两级，一级 2–5 个主题分区，每张卡片只承载一个同级主题，不把组件平铺成长卷。
骨架：main.sc-wrap > h1（唯一） + 2–5 个带标题或 aria-label 的 section.sc-card + .sc-tabbar（3–5 项，常驻）；h1 → h2 → h3 不跳级，DOM 顺序 = 视觉顺序。
一屏只有一个 .sc-btn-primary；卡片 28 圆角、无描边、间距 12、内边距 16 20。
间距 4/8/12/16/20/24/32/40；圆角 12/16/28/999（圆形 50%）；字号取字阶，最小 12（底栏 11 例外）。
动效只用 transform / opacity，时长五档 --ui-dur-* 与三条曲线 --ui-ease-*，必须包含 prefers-reduced-motion 降级。
深色与大字只换令牌（data-theme="dark" / data-bigfont）；状态齐全；文案动词 + 结果，不用 emoji。
交付前跑 node scripts/audit.mjs <页面>、node scripts/check-css.mjs 与 node scripts/check-semantics.mjs <页面>，列出用到的令牌。
```

**② 安卓端（WebView 壳单文件页面）**

```text
读取 SKILL.md、tokens.css、soft-card.css、references/platforms.md、references/android.md。
零外部请求；viewport 加 viewport-fit=cover；meta color-scheme=light dark。
安全区：顶部 env(safe-area-inset-top)；底栏 bottom: calc(14px + env(safe-area-inset-bottom))；底部留 96。
实现 window.DS_LAYERS（唯一后进先出叠层清单，每个可打开层标 data-ds-layer）+ window.dsCanGoBack()（由清单派生）+ window.dsBack()（按清单逐级返回）+ window.dsNotifyBack()（每次叠层 / 换页变化后经壳桥 dsBackBridge.sync() 同步 isEnabled）；禁止散落 if 判断、自造返回接口名或只在 onPageFinished 同步拦截态——灯箱/全屏预览 → 弹层/菜单/确认框 → 全屏展开层 → 子页 → 非首页页签回首页；只有一级首页才 return false；壳未就绪时返回 'pending'，不误退出；切页签不压栈，关闭即清状态，进程重建回固定起始页。
大字由壳设置 html[data-bigfont]；深色用 data-theme 或 prefers-color-scheme，只换令牌。
不做横向滑动翻页；页面无横向滚动；可点区域 ≥ 44（主要按钮 ≥ 48 高）；touch-action: manipulation。
状态齐全：骨架用 surface-muted，错误用 alert-soft + alert-ink，不用原生 alert()。
用原生 button / a 与完整 aria-* 语义（图标按钮 aria-label、弹层 role="dialog" + aria-modal、步进器 aria-valuenow 同步），不写 <div onclick>。
交付前自检 window.dsBack 逐层返回（每个可打开的浮层都实测一次，一级首页才退出）、320px 无溢出，跑 node scripts/audit.mjs、node scripts/check-backkey.mjs page.html --shell MainActivity.java、node scripts/check-hierarchy.mjs page.html 与 node scripts/check-semantics.mjs page.html（均 0 条 P0）。
```

## Android Integration

安卓端令牌映射：`android/DSTheme.kt`（`DSColorLight` / `DSColorDark` / `DSSpace` / `DSRadius` / `DSType` / `DSMotion`），与 `tokens.css` 一一对应，`node scripts/check-android.mjs` 校验 6 项一致性。WebView 壳配置（边缘到边、返回键、字体缩放、深色同步、禁止缩放、无光晕）见 `references/android.md › 壳配置清单`。

## Style References

| 来源 | 吸收的可量化特征 | 不迁移 |
|---|---|---|
| **Linear** | 单一低饱和强调色、紧行高与负字距、过渡短促、近黑不纯黑 | 品牌紫与玻璃光效 |
| **Vercel** | 黑白主调、1px 细线、克制阴影、明确字阶 | 营销页网格背景装饰 |
| **Stripe** | 4/8 基准间距、大留白、强调色只占小面积 | 品牌渐变光带 |
| **Miuix / Melody** | 28 大圆角卡片、毛玻璃悬浮胶囊、按压回弹、底栏指示器跟手 | 迷你播放条、上滑收缩底栏 |
| **清心记** | 本规范的完整落地实例：暖灰底 + 翡翠绿、单一主色、无广告克制语气 | 业务语义与专用组件 |
| **Fluent 2 / Material 3 / Open Props** | 动效三条曲线与五档时长的开源出处（过冲峰值 6.5%，时长梯度 100–500ms） | 16 档时长、9 条曲线、逐点弹簧 |
| **shadcn/ui / Radix Themes** | 4 / 8 / 12 间距与输入框尺寸基线；中性灰 + 单一强调色 | 默认 36px 控件高度与 shadcn 中性灰板 |
| **Stringers · 什么值得做** | 上游现成库（300+ 风格卡、100 个 60fps 动效、160 组流程、780+ 开源设计 Skill，按 `references/upstream.md` 需要时现取）；反 AI 味 Craft Floor（真实数据、不造紧迫、不隐藏价格、不拿装饰凑版面）与 60fps 动效纪律 | 直接套用 iOS 皮肤、把风格卡 / 源码 / 素材复制进仓库、引入 SwiftUI / Expo 依赖、付费墙 / 过审 / ASO 结论 |
| **夏夏的 AI 灵感动效库** | 网页动效上游（MIT，38 期 362 组独立动效、265 组真实交互 + 中文提示词）；只借交互状态顺序、手势与落点节奏、拖拽取消 / 键盘 / `reducedMotion` / `aria-live` 等可用性做法 | Canvas / SVG / WebGL 逐帧源码与 ZIP 整包入库、霓虹 / 浮光 / 拟物粒子等炫技效果、第三方运行库依赖 |
| **DawnUI** | 网页微交互参考（**PolyForm Noncommercial 1.0.0**）：387 个纯 HTML / CSS / JS 组件、单文件导出与只读 MCP；核心层仅借交互思路与状态顺序 | 复制其代码进核心 / MITNC 目录、商业项目取用其实现或派生、安装其 npm 包与 MCP；表现层例外：v4.0 在 `expressive/vendor/dawnui/` 隔离收录 8 个组件供非商业使用，见 `DESIGN-EXPRESSIVE.md` 与 `THIRD-PARTY-NOTICES.md` |
| **Vela UI（同作者自产）** | 可商用网页组件结构与工程门禁上游（MIT，v4.1）：`theme-toggle` / `toast-stack` 的结构与状态顺序、预设门禁思路、JS 计时跟令牌与 WebView rAF 时钟坑；按核心 `--ui-*` 令牌重写 | 复制其源码或 `--v-*` 令牌进核心、保留电光青柠色板 / 暗底默认 / 霓虹与 WebGL 场景动效、为 toast 进度条引入第 4 条曲线 |

**本系统落点**：限制变量数量而不是增加样式——有彩色 2 个（墨 + 主色，状态色除外）、圆角 4 档、时长 5 档、曲线 3 条、字重 4 档、阴影 5 档。变量越少，AI 生成时的漂移面越小。

## Usage Notes

1. **读取顺序**：`Overview` → `Colors / Typography / Layout / Shapes / Motion` 的 YAML → `Components` → `Do's and Don'ts` → `Platform Interaction Matrix` → 按任务取 `references/prompts.md` 模板。
2. **优先级**：`Do's and Don'ts` ＞ YAML 令牌 ＞ Components → 本文其他描述。未定义的视觉决策取最近令牌，不新造值；新增令牌须同步 `tokens.css`、`android/DSTheme.kt`、`index.html` 内联与 `references/tokens.md`，并重跑脚本。
3. **文件位置**：本文件放项目根目录。若工具链期望 `DESIGN.md`，直接使用本文件名；在 `AGENTS.md` / 项目规则里加一行：任何 UI 工作前先读 `DESIGN.md`（或 `SKILL.md`）。
4. **校验命令**（Node 18+）：

   ```bash
   npx @google/design.md lint DESIGN.md          # 令牌引用、对比度、章节顺序
   node scripts/check-tokens.mjs                 # tokens.css ↔ index.html ↔ tokens.md
   node scripts/check-android.mjs                # tokens.css ↔ android/DSTheme.kt
   node scripts/check-css.mjs                    # soft-card.css 与 examples/ 的字面量拦截
   node scripts/check-presets.mjs                # 换主色 / 预设层协议门禁
   node scripts/contrast.mjs                     # 54 对对比度
   node scripts/audit.mjs path/to/page.html      # 外部页面审计
   ```

   `lint` 的对比度问题只输出 warning、退出码仍为 0；需要 CI 拦截时解析 JSON 输出。`orphaned-tokens` warning 属正常（深色覆盖令牌与 border / overlay 等规范未提供组件属性的令牌），不要为消警删除令牌。
5. **修改流程**：改 `tokens.css` → 同步 `index.html` 内联与 `#tokenCode`、`references/tokens.md` 颜色表、`android/DSTheme.kt` → 跑 `check-tokens`、`check-android`、`check-css`、`contrast`、`check-refs`、`node --test scripts/*.test.mjs`。禁止只改 CSS 不改令牌表。
6. **生成后自检**：无裸 hex；无裸 px 颜色 / 圆角 / 间距；一屏一个主按钮；阴影只出现在卡片与浮层；动效只涉及 `transform` / `opacity` 且时长在五档内、曲线在三条内；有 `:focus-visible` 与禁用态；亮 / 暗 / 大字 / 320px 各看一次；无 emoji 与「确定 / 提交」式文案；安卓页面实现 `window.dsBack()` 与安全区。
7. **缺现成风格 / 动效 / 流程 / 设计 Skill**：先查 `references/upstream.md` 去上游取现成——移动端原生 / 风格 / 流程 / Skill 查 Stringers（`design-md/<brand>/DESIGN.md`、`stringers.io/styles|motion|flows|skills`），网页动效与交互细节查夏夏动效库（`catalog.json`、`notes/`、`zips/` 的 README 与提示词），可商用网页组件结构与工程门禁查 Vela UI（`r/index.json`、`scripts/check*.mjs`），网页成品微交互查 DawnUI（`dawnui.csuyincs.dpdns.org/components/`、只读 MCP；**PolyForm 非商业许可，核心层只借思路**）；核心层只抽参数与结构，映射到本文件令牌与红线，上游源码 / ZIP / 素材不入核心，商业项目不取用 DawnUI 实现。表现层（`data-surface="expressive"`）例外：可直接用 `expressive/vendor/` 隔离收录的现成组件（DawnUI 8 个仅非商业、夏夏 2 个 MIT），规则见 `DESIGN-EXPRESSIVE.md` 与 `THIRD-PARTY-NOTICES.md`。
8. **JS 计时与减弱动态双保险**：JS 等待时长须读 `--ui-dur-*` 或由 `transitionend` 驱动，补间统一用 `performance.now()`，不与 rAF 回调时间戳混用（安卓 WebView 时钟起点不同会让动画停不下来）；令牌层兜底之外，独立组件 / 单文件 HTML 保留显式 `@media (prefers-reduced-motion: reduce)` 守卫与 JS 媒体查询，并提供 `html[data-motion="reduce"]` 手动 kill-switch。
9. **仓库改动与发版**：改本仓库时先在分支（`feat/*`）提交与推送，不直接改 `main`；一版做完、校验全过再合入 `main` 发版（Pages 从 `main` 构建），只快进不强推，发版打 tag（见 `AGENTS.md › 分支与发布`）。
10. **版本**：`4.7.0`（schema `alpha`）。表现层子规范见 `DESIGN-EXPRESSIVE.md`（独立 `--ex-*` 令牌，不改变本文件）。修改 YAML 后先跑 `npx @google/design.md diff` 与 `lint`。
