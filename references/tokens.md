# 令牌与数值

来源类别：

| 类别 | 含义 | 怎么用 |
|---|---|---|
| **规范约定** | 本仓库 `tokens.css` 与 `index.html` 写明的值 | 直接引用；改动须三处同步并重跑 `scripts/check-tokens.mjs` |
| **推导** | 由令牌按文中公式算出的值（对比度、比例、换算） | 改动后重新计算，并重跑 `scripts/contrast.mjs` |
| **建议** | 规范未写死、由参考实现选定的值（如大数字 64px） | 使用时要说明是建议，项目可自定 |

`tokens.css` 是唯一数值来源；本页用于阅读与评审引用。颜色表由 `scripts/check-tokens.mjs` 校验，与 `tokens.css` 不一致即失败。

## 颜色

| 令牌 | 浅色 | 深色 | 用途 |
|---|---|---|---|
| `--ui-bg` | `#F4F6F5` | `#0F1210` | 页面底色 |
| `--ui-bg-soft` | `#ECF1EE` | `#141816` | 顶部径向渐变起点、舞台底 |
| `--ui-surface` | `#FFFFFF` | `#1A1E1C` | 卡片、弹层、胶囊底、选中项 |
| `--ui-surface-muted` | `#F2F5F3` | `#232825` | 分段槽、次按钮、标签、输入框 |
| `--ui-line` | `#E6ECE8` | `#2A302D` | 列表分隔线、开关轨道 |
| `--ui-line-strong` | `#D2DBD6` | `#363E3A` | 弹层把手、需更明显的分隔 |
| `--ui-ink` | `#151916` | `#F0F2F1` | 标题、正文、主数字 |
| `--ui-ink-2` | `#4B574F` | `#A7B2AC` | 正文说明、次按钮文字 |
| `--ui-ink-3` | `#67736C` | `#8B9690` | 副标题、角标、未选中项、占位符 |
| `--ui-primary` | `#3E7CB1` | `#8CBCDF` | 图形、图标、装饰（不承载正文） |
| `--ui-primary-2` | `#7FA9D1` | `#A9CFE9` | 渐变、图表次级、焦点底 |
| `--ui-primary-strong` | `#2A5D8F` | `#8CBCDF` | 主色文字、主按钮底、选中标签底 |
| `--ui-primary-soft` | `#E3EDF6` | `#1C2C3A` | 选中态浅底、图标底、横幅底 |
| `--ui-on-primary` | `#FFFFFF` | `#0A1420` | 主色底上的文字 |
| `--ui-gold` | `#C69B52` | `#D8B475` | 荣誉、会员、提示图形 |
| `--ui-gold-ink` | `#82612B` | `#D8B475` | 金色文字 |
| `--ui-warn` | `#C9715B` | `#E08B76` | 警示图形、图标 |
| `--ui-warn-ink` | `#A34B35` | `#E08B76` | 警示文字 |
| `--ui-info` | `#3E6F82` | `#82BCCD` | 中性提示、第三方标识 |
| `--ui-focus` | `#2A5D8F` | `#A9CFE9` | 焦点环、输入聚焦描边 |
| `--ui-heat-0` | `#EEF1F4` | `#20242A` | 强度色阶 0（空） |
| `--ui-heat-1` | `#D7E4EF` | `#263442` | 强度色阶 1 |
| `--ui-heat-2` | `#B3CCE2` | `#2E4860` | 强度色阶 2 |
| `--ui-heat-3` | `#7FA9D1` | `#3E6C95` | 强度色阶 3 |
| `--ui-heat-4` | `#2A5D8F` | `#8CBCDF` | 强度色阶 4（满），与 `primary-strong` 同值 |
| `--ui-alert-soft` | `#F4DFD9` | `#4C312C` | 异常、失败、错误的浅底 |
| `--ui-alert-ink` | `#A34B35` | `#E89A86` | 异常、失败、错误的文字 |
| `--ui-knob` | `#FFFFFF` | `#FFFFFF` | 开关圆点等中性小件 |
| `--ui-overlay` | `rgba(16,20,26,.38)` | `rgba(0,0,0,.55)` | 弹层 / 二级页遮罩（可叠 `blur(8px)`）；不用于卡片或正文 |

规则：

- 颜色一律写 `var(--ui-*)`，组件和页面样式不出现 hex / rgb / hsl 字面量。工具类阴影允许用 `color-mix` 从令牌派生。
- 主色只有一组：`primary`（图形）→ `primary-strong`（文字/按钮）→ `primary-soft`（底）。不要在 `primary` 上放 15px 正文：浅色下仅 4.45:1（推导，见下）。
- `heat-*` 只表示数量/程度；失败和异常走 `alert-soft` + `alert-ink`，不用色阶或纯红表达。
- 遮罩只走 `--ui-overlay`（浅色 38% 墨、深色 55% 黑）；弹层内文字与按钮仍用表面令牌，不要为遮罩单独写半透明色。
- 深色主题只换令牌，不重写组件样式；深色主色提亮，`on-primary` 改为深墨。

## 换主色的算法

只替换 5 个值（浅色、深色各一套），其余令牌不动：

| 令牌 | 作用 | 选择约束 |
|---|---|---|
| `--ui-primary` | 图形、图标、装饰 | 与 `bg` / `surface` 对比 ≥ 3:1 |
| `--ui-primary-strong` | 主色文字、主按钮底 | 浅色：与 `surface`、`primary-soft`、`surface-muted` 均 ≥ 4.5:1，且 `on-primary`（白）≥ 4.5:1；深色：同上 |
| `--ui-primary-2` | 渐变、图表次级 | 比 `primary` 亮一档，不要求文字对比 |
| `--ui-primary-soft` | 选中底、图标底、横幅底 | 与 `primary-strong` 文字 ≥ 4.5:1（浅色需很浅，深色需很暗） |
| `--ui-on-primary` | 主色底上的文字 | 浅色通常 `#FFFFFF`，深色取深墨（如 `#0A1420`） |

同时更新 `--ui-focus`（深色可同 `primary-2`）和 `--ui-heat-*`、`--ui-gold`、`--ui-warn`、`--ui-info` 的对应档，并把新色值同步进 `android/DSTheme.kt`（深浅两套），再跑：

```bash
node scripts/contrast.mjs
node scripts/check-android.mjs
```

## 主题预设层协议（项目层按需叠加）

规范**不圈死强调色**：默认只有一组主色（雾靛蓝），换主色即替换 5 个值；项目需要多套气质时，按正交覆盖层协议叠加，顺序固定、互不覆盖非目标键：

1. **颜色预设**（`color`）：覆盖该项目的浅 / 深底色、表面、文字与 5 个主色；默认预设必须是空覆盖（零漂移）。
2. **强调色预设**（`accent`）：只覆盖 `--ui-primary` 与 `--ui-primary-2` 等强调色键，可叠加到任意颜色预设上。
3. **动效预设**（`motion`）：只缩放 `--ui-dur-*`，默认 45ms 错峰保持不变；高频操作界面可整体缩短，叙事页可整体放长，但**仍须保持 5 档时长单调递增、3 条曲线不变**。

在 `<html>` 上用 `data-preset` / `data-accent` / `data-motion-preset` 显式声明，令牌按「`tokens.css` → 颜色 → 强调色 → 动效」顺序引入；`prefers-reduced-motion: reduce` 的收敛覆盖始终最后生效且优先级最高。

**门禁要求**（`node scripts/check-presets.mjs`，思路源自 Vela UI 的 `check-presets.mjs`）：

- 每套浅 / 深配色满足 WCAG AA：正文 ≥ 4.5:1、图形 ≥ 3:1、主色底上文字 ≥ 4.5:1；
- 时长档单调递增，曲线仍只用 3 条，reduced-motion 收敛到 1ms；
- 设计工具导入变量（如 Figma Variables）与 CSS 令牌逐条一致；
- 默认预设零漂移：不叠加任何覆盖时与 `tokens.css` 完全一致。

### 官方主题色预设（presets/）

规范入库 7 套预校验的强调色预设（默认雾靛蓝不入库，即 `tokens.css` 本身），每套覆盖同一组 12 个键（5 主色 + `focus` + `heat-0..4`）的浅 / 深两套值，全部通过对比度门禁（`check-presets.mjs` 第 5 项自动校验）。**项目按气质选一套**，不是只能用默认：

| 预设 | 浅色 `primary` / `primary-strong` | 气质与适用 |
|---|---|---|
| `emerald` 翡翠绿 | `#2E9E77` / `#187654` | 自然 · 生机；通用偏自然 / 记录类 |
| `terracotta` 陶土珊瑚 | `#C4643C` / `#A34A28` | 温暖 · 有质感；生活 / 餐饮 / 手作类 |
| `violet` 紫藤 | `#7B5EA7` / `#5D4484` | 优雅 · 有格调；工具 / 创作 / 知识类 |
| `rose` 玫瑰豆沙 | `#B25B7A` / `#8E3F5C` | 柔和 · 亲和；健康 / 社区类 |
| `ocean` 海雾青 | `#2B7A8C` / `#1D5C6D` | 清爽 · 平静；效率 / 阅读 / 天气类 |
| `slate` 石墨蓝灰 | `#56677A` / `#3E4E5F` | 中性 · 冷静；写作 / 笔记 / 极简类（近单色） |
| `moss` 苔绿 | `#6E8F3C` / `#516B2A` | 松弛 · 田园；园艺 / 环保 / 慢生活 |

两种接入方式：

1. **运行时叠加**（产品内多主题，用户可切换）：引入选中预设并声明——

   ```html
   <link rel="stylesheet" href="tokens.css">
   <link rel="stylesheet" href="presets/terracotta.css">
   <html lang="zh-CN" data-accent="terracotta">
   ```

   预设只覆盖主色系键，底色 / 文字 / 组件样式全部沿用默认；`data-theme="dark"` 时自动切到预设的深色值。
2. **静态烘焙**（单文件 HTML / WebView 壳，固定一套强调色）：`node scripts/apply-preset.mjs --list` 挑选，`--set <slug>` 把主色值同步写进 `tokens.css`、`index.html`、`android/DSTheme.kt` 与本页颜色表，烘焙后全部门禁仍绿；`--reset` 恢复默认雾靛蓝。

自造颜色时仍走「换主色的算法」并把新配对加进 `scripts/contrast.mjs` 的 `PAIRS` 校验；不达标时用 `node scripts/suggest-contrast.mjs --fg "#7FA9D1" --bg "#FFFFFF"` 求同色相、最小步长的合规替代色。预设文件自身只允许主色系键，覆盖其他键会被 `check-presets.mjs` 拦下。

**预览 / 切换控件的数据属性必须避开主题选择器**：`data-accent` / `data-theme` 已被令牌选择器占用，控件自身计数请用 `data-color` / `data-pz-accent` 之类命名空间；否则按钮会被预设 CSS 套上整套令牌（Vela UI 预设预览页真实踩过，见 `references/pitfalls.md`）。

所有门槛数值（正文 4.5 / 图形 3、最小字号 12、触控 44、五档时长、图标占比 60–70%）统一声明在根目录 `constraints.json`；`node scripts/check-constraints.mjs` 校验令牌、脚本、文档与它一致。

## 动效与层级

动效令牌只负责「曲线 + 时长」两件事，`soft-card.css` 与页面自定义动画都引用它们；语义与场景见 `references/motion.md`。

**曲线（3 条，全部取自开源令牌）**

| 令牌 | 值 | 开源出处 | 用途 |
|---|---|---|---|
| `--ui-ease-standard` | `cubic-bezier(0,0,0,1)` | Fluent 2 `curveDecelerateMid` = M3 `StandardDecelerate` | 默认：位移、淡入淡出、内容切换、页切换、卡片入场、底栏指示器、底部弹层、折叠展开 |
| `--ui-ease-emphasized` | `cubic-bezier(.05,.7,.1,1)` | Material 3 `EmphasizedDecelerate` | 二级页整页滑入、弹层上滑（长位移） |
| `--ui-ease-spring` | `cubic-bezier(.5,.75,.75,1.25)` | Open Props `--ease-elastic-out-1` | 松手回弹、开关圆点、图标选中弹一次、折叠箭头（过冲峰值 6.5%） |

**时长（5 档，对应 Fluent 2 命名档 / M3 时长档）**

| 令牌 | 值 | 用途 |
|---|---|---|
| `--ui-dur-press` | `.1s` | 按压反馈：缩小到 0.95 / 0.985 |
| `--ui-dur-fast` | `.2s` | 颜色、背景、阴影、遮罩淡入等轻过渡 |
| `--ui-dur-base` | `.3s` | 页切换、内容切换、折叠展开 |
| `--ui-dur-slow` | `.4s` | 松手回弹、底栏指示器、开关圆点、二级页滑入、折叠箭头 |
| `--ui-dur-enter` | `.5s` | 卡片入场、页签图标选中弹一次、底部弹层上滑 |

错峰步进 **45ms** 不是时长令牌：它只是延迟间隔，仅允许写在 `transition-delay` / `animation-delay` 里（`calc(var(--i) * 45ms)`），`check-css.mjs` 只放行 45ms 的延迟，`90ms` / `.09s` 这类倍数值会被拦截。

| 令牌 | 值 | 用途 |
|---|---|---|
| `--ui-z-base` | `0` | 普通内容、指示器底层 |
| `--ui-z-raised` | `1` | 压在指示器上的页签按钮等 |
| `--ui-z-sticky` | `10` | 吸顶条、顶栏页名胶囊 |
| `--ui-z-tabbar` | `20` | 悬浮底栏外壳 |
| `--ui-z-overlay` | `40` | 弹层遮罩 |
| `--ui-z-modal` | `50` | 弹层 / 二级页 |
| `--ui-z-toast` | `60` | Toast |

- 只允许使用这七档层级，不写 `z-index: 9999`；同层元素不靠加大 z-index 抢位置。
- 安卓端：`android/DSTheme.kt` 的 `DSMotion` 与本表的时长、曲线一一对应（秒 → 毫秒）；改完跑 `node scripts/check-android.mjs`。
- 组件与示例页里出现写死的圆角 / 字号 / 间距 / 颜色 / 动效时长 / 裸写 `ease` / `linear` / `z-index` 会被 `node scripts/check-css.mjs` 拦截。

## 字阶

| 角色 | 字号 / 字重 / 行高 | 字距 | 建议类名 |
|---|---|---|---|
| 页面大标题 | 38px / 800 / 1.12 | -0.02em | `.sc-head h1`（`--ui-fs-display`） |
| 核心大数字 | 64px / 800 / 0.92 | -0.045em | `.sc-num`（建议） |
| 二级页标题 | 23px / 800 / 1.2 | -0.015em | `.sc-subhead h2`（`--ui-fs-page`） |
| 统计数字 | 28px / 700 / 1.15 | 0 | 建议 |
| 小节标题 | 17px / 800 / 1.4；卡片内标题 15px / 800 | 0 | 建议 `.sc-title`；组件内为 `.sc-card > b` |
| 引言 | 17px / 600 / 1.7，左 3px 主色线 | 0 | 建议 |
| 正文 | 15px / 400 / 1.6 | 0 | `--ui-fs-body` |
| 列表主文案 | 15px / 600；副行 12px / 400 / `ink-3` | 0 | `.sc-r-txt` |
| 辅助说明 | 13px / 400 / 1.55 | 0 | `--ui-fs-sm` |
| 角标 / 注脚 | 12px / 400 / 1.5 | 0 | `--ui-fs-caption` |
| 底栏标签 | 11px / 700 / 0.02em | 0.02em | `.sc-tabbar button`（`--ui-fs-micro`，唯一允许 < 12px 的文字） |

- 字体栈：`--ui-font-sans`（系统无衬线），`--ui-font-mono` 仅用于文档 / 代码 / 数字角标，未写入 `tokens.css`，需要时在项目里自增。
- 最小字号 12px，例外只有底栏标签 11px。等宽数字加 `font-variant-numeric: tabular-nums`。
- 8 个 `--ui-fs-*` 是令牌；核心大数字 64px、统计数字 28px、引言 17px 等「建议」类展示字号不在令牌内，由页面样式自定；组件的 font-size 必须走令牌（`check-css.mjs` 拦截字面量，不能用 64px / 14.5px 这类裸值）。
- 大字模式 `html[data-bigfont]` 只放大 8 个 `--ui-fs-*`（约 +15%：38→40、28→32、23→26、17→19、15→17、13→15、12→13.5、11→12），不改字重、间距、圆角与图标。

## 间距 · 圆角 · 阴影

| 类别 | 令牌 |
|---|---|
| 间距（4px 网格） | `--ui-space-4` … `--ui-space-40`：4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 |
| 布局 | `--ui-content-max:520px`、`--ui-gutter:16px`、`--ui-tap-min:44px`、`--ui-row-min:48px` |
| 圆角四档 | `--ui-radius-sm:12px`、`--ui-radius-md:16px`、`--ui-radius-lg:28px`、`--ui-radius-full:999px` |
| 阴影 | `--ui-shadow-sm` / `md` / `card` / `lg` / `--ui-glass-shadow` |

间距约定：卡片间 12；卡片内边距 16 20（紧凑 16）；区块间 24；相邻可点元素 ≥ 8。圆角只用四档：卡片 / 弹层 / 横幅 28、内嵌组件与输入 16、图标底 12、按钮 / 标签 / 底栏 999（圆形用 50%）。阴影：静态卡片只用 `--ui-shadow-card`；小件 `sm`；悬浮按钮 `md` 或自算柔影；大浮层 `lg`；悬浮胶囊 `--ui-glass-shadow`（玻璃内亮边）；组件的局部柔影（主按钮、弹层、页名胶囊、返回按钮）用 `color-mix` 从令牌派生，`check-css.mjs` 不检查 `box-shadow`。

## 对比度下限（推导）

- 正文级文字 ≥ **4.5:1**（所有字号小于 18.66px 粗体 / 24px 常规的文字都按这一档）。
- 图形、图标、焦点环、大字 ≥ **3:1**。
- 已校验 54 对：浅色与深色各 27 对，见 `scripts/contrast.mjs` 的配对表；新增配色或组件底色的文字组合时，把新配对加进 `PAIRS` 再跑一遍。

| 常见搭配（浅色 / 深色） | 对比度 |
|---|---|
| `ink` / `surface` | 17.76 / 14.98 |
| `ink-2` / `surface` | 7.57 / 7.71 |
| `ink-3` / `surface-muted` | 4.51 / 4.90 |
| `primary-strong` / `surface` | 6.86 / 8.32 |
| `primary-strong` / `primary-soft` | 5.79 / 7.05 |
| `on-primary` / `primary-strong` | 6.86 / 9.15 |
| `alert-ink` / `alert-soft` | 4.54 / 5.27 |
| `primary` / `surface`（图形） | 4.45 / 8.32 |
