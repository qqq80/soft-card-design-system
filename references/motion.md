# 动效规范

动效只解释因果：从哪里来、去了哪里、什么被选中。没有解释作用的动效不做。全部动效必须能被 `prefers-reduced-motion: reduce` 一键关闭。

曲线与时长全部令牌化，并**对齐可查的开源出处**（完整来源与许可见 README「开源对标」）：

- 曲线 3 条：`--ui-ease-*`（Fluent 2 / Material 3 / Open Props）
- 时长 5 档：`--ui-dur-*`（每档同时命中 Fluent 2 命名档与 M3 时长档）

组件与页面统一引用令牌，不重复写 `cubic-bezier(...)` 或秒数；安卓 Compose 端对应 `android/DSTheme.kt` 的 `DSMotion`，两端由 `scripts/check-android.mjs` 校验一致。

需要新的动效手感时，先按 `references/upstream.md` 取 1–3 个现成候选，只抽参数、节奏与状态顺序，再映射到下面三条曲线、五档时长；过冲仍限 `spring` ≤6.5%，只做 `transform` / `opacity`，不复制源码入仓库：

- **移动端原生 / 弹簧参数**：Stringers 动效库（`stringers.io/motion/`，13 类 100 个，含可播放预览与 SwiftUI / Expo 单文件源码）；不引入 Skia / Reanimated 依赖。
- **网页动效 / 交互手感**：夏夏动效库（`catalog.json` 与 `notes/note-NN.md`，如第 37 期底部导航、第 36 期下拉刷新、第 33 期滑块、第 30 期加载）；只借手势与落点节奏，不搬 Canvas / SVG / WebGL 逐帧源码或 ZIP，霓虹 / 浮光 / 拟物粒子等炫技效果不采用。

## 三条曲线

| 名称 | 令牌 | 曲线 | 开源出处 | 用途 |
|---|---|---|---|---|
| 标准 | `--ui-ease-standard` | `cubic-bezier(0,0,0,1)` | Fluent 2 `curveDecelerateMid`（= M3 `StandardDecelerate`，同值） | 默认：位移、淡入淡出、内容切换、页切换、卡片入场、底栏指示器、底部弹层、折叠展开 |
| 强调缓出 | `--ui-ease-emphasized` | `cubic-bezier(.05,.7,.1,1)` | Material 3 `EmphasizedDecelerate` | 整页级滑入（二级页）、长位移面板（弹层上滑） |
| 弹性 | `--ui-ease-spring` | `cubic-bezier(.5,.75,.75,1.25)` | Open Props `--ease-elastic-out-1` | 松手回弹、开关圆点、图标弹一次、折叠箭头 |

- 过冲只允许出现在 `spring`，峰值 **6.5%**（原 9.8% 偏弹，已收敛）；`standard` 与 `emphasized` 均不过冲。
- 不允许自定义第四条曲线；位移距离不同只换时长档，不换曲线。
- 旧曲线的替代关系：`decelerate` → `emphasized`；`indicator`、`pop` → `standard`。

## 五档时长

| 令牌 | 值 | 对应开源档（Fluent 2 / M3） | 用途 |
|---|---|---|---|
| `--ui-dur-press` | `.1s` | Faster 100 / Short2 100 | 按压反馈（`scale(.95)`、行 `.985`） |
| `--ui-dur-fast` | `.2s` | Normal 200 / Short4 200 | 颜色、背景、阴影、遮罩淡入等轻过渡 |
| `--ui-dur-base` | `.3s` | Slow 300 / Medium2 300 | 页切换、内容切换、折叠展开 |
| `--ui-dur-slow` | `.4s` | Slower 400 / Medium4 400 | 松手回弹、底栏指示器、开关圆点、二级页滑入、折叠箭头 |
| `--ui-dur-enter` | `.5s` | UltraSlow 500 / Long2 500 | 卡片入场、图标选中弹一次、底部弹层上滑 |

- 只用这五档；不得出现 `.32s`、`.38s`、`.42s`、`.46s` 这类散值。
- 时长与曲线分开取：同一时长档可以配不同曲线（如 `slow` 可配 `emphasized` 用于二级页、配 `spring` 用于松手回弹）。
- **45ms 错峰步进不是时长档**：它只是延迟间隔，只允许写在 `transition-delay` / `animation-delay` 里（如 `transition-delay: calc(var(--i) * 45ms)`），不得出现 `90ms`、`.09s` 这类倍数值，也不进 `transition` / `animation` 的时长位；`check-css.mjs` 只放行 45ms 的延迟。

## 场景与时长

| 场景 | 时长 | 曲线 | 说明 |
|---|---|---|---|
| 按压反馈 | `0.10s` | standard | 按钮 / 标签 / 卡片缩放到 0.95，行 0.985 |
| 颜色 / 阴影 / 背景 | `0.20s` | standard | 状态换色、阴影变化、遮罩淡入 |
| 页切换 | `0.30s` | standard | 按页签顺序前后移动 24px + 淡入淡出 |
| 内容切换 | `0.30s` | standard | 分段 / 标签切换上移 8px 淡入 |
| 折叠展开 | `0.30s` | standard | 内容上移 6px 淡入；箭头旋转 0.40s spring |
| 松手回弹 | `0.40s` | spring | 弹性过冲 6.5% 回到 1 |
| 底栏指示器 | `0.40s` | standard | 位置与宽度同时过渡，无过冲落位 |
| 二级页滑入 | `0.40s` | emphasized | 整页右侧滑入；内容再上移 12px 淡入 |
| 底部弹层 | `0.50s` | emphasized | 上滑；遮罩 0.20s 淡入 |
| 卡片入场 | `0.50s` | standard | 上移 16px + 轻缩放 0.992，子项按 45ms 错峰（延迟间隔，见下） |
| 图标选中 | `0.50s` | spring | 0.82 → 1.065 → 1，单次 |
| 开关圆点 | `0.40s` | spring | 位移 18px，过冲峰值约 1.2px |

## 实现约束

1. **只动 `transform` 与 `opacity`**，不动 `width`、`height`、`top`、`left`（底栏指示器用 `left/width` 是位移特例，可改用 `transform: translateX` + 固定宽，性能更好）。
2. **入场只播一次**：切页不重播卡片入场（只首次加载 / 首次显示时播）。切换标签用内容淡入代替整块重绘。
3. **错峰 ≤ 5 项、间隔 45ms**：延迟用 `transition-delay: calc(var(--i) * 45ms)`；超过 5 项的列表不逐项动，整体淡入。
4. **离屏暂停**：非当前页或隐藏容器内的动画 `animation-play-state: paused` 且不可交互；隐藏页（`display:none` / `visibility:hidden`）不触发动画。
5. **不做无限循环动画**（加载指示除外）。装饰性呼吸、漂浮、发光循环会耗电并分散注意。
6. **玻璃模糊克制**：`backdrop-filter` 只用于底栏、顶栏胶囊、弹层遮罩等悬浮层；卡片与内容不常驻 `blur`。
7. **弹层 / 二级页可中断**：动画进行中再点返回立即反向，不排队。
8. **合成层与 60fps**：位移与缩放只走合成层（`transform` / `opacity`）；不通过 JS 逐帧改布局属性或用 React state 驱动每帧动画；`will-change` / 提升合成的写法只给正在动的元素，结束即撤（参考 Stringers `motion.md` 的 60fps 纪律，MIT）。
9. **触觉只在原生**：轻触觉反馈只用于安卓 Compose 原生（`HapticFeedback` 一类），且只在吸附、阈值、完成等关键节点触发；网页与 WebView 不用 `navigator.vibrate()` 模拟。
10. **JS 计时跟令牌**：组件脚本里的 `setTimeout` / `transitionend` 等待时长必须从 `getComputedStyle` 读 `--ui-dur-*`（或由 CSS 事件驱动），不写死毫秒数；补间统一用 `performance.now()` 计算 `t`，**不要拿 `requestAnimationFrame` 回调的时间戳与 `performance.now()` 混用**——在部分安卓 WebView 中两者时钟起点不同（rAF 时间戳可能从开机算起），会让 `t` 永远到不了 1、动画停不下来（源自 Vela UI v0.5.1 的真实修复，MIT）。

## 减弱动态（必须实现）

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
    scroll-behavior: auto !important;
  }
}
```

- 关闭后：没有位移、缩放回弹、错峰入场；状态切换直接到位，保留透明度变化即可。
- 自动轮播 / 自动播放的内容在减弱动态下不自动开始。
- **双保险**：令牌层兜底之外，每个独立组件 / 单文件 HTML 仍显式写 `@media (prefers-reduced-motion: reduce)` 守卫，防止有人把组件或样式片段抠出去单独用时丢失降级；JS 驱动补间前也须查询 `matchMedia('(prefers-reduced-motion: reduce)')`，命中时直接落终态。
- **手动 kill-switch**：提供 `html[data-motion="reduce"]` 作为系统设置之外的临时关闭开关，与媒体查询走同一套降级结果；默认跟随系统，无需用户手动关闭。
- 在 `soft-card.css` 中已对 `.sc` 作用域内置上述规则（同时覆盖 `html[data-motion="reduce"]`）。

### 减弱动态分三档

减弱动态不等于全部静态。按「是否引起前庭反应」分档处理（参考社区 `accessible-animation` 的三档法）：

| 档 | 内容 | 处理 |
|---|---|---|
| Tier 1 必须去掉 | 视差、整屏 / 大区域位移、大元素缩放、3D 旋转、自动轮播 / 循环装饰、滚动劫持 | 直接移除；减弱动态下不得出现 |
| Tier 2 缩短或改淡入 | 中等位移的入场、展开、抽屉、弹层上滑 | 去掉位移；需要保留「发生了变化」的提示时，改为 ≤ 200ms 的透明度过渡或直接到位 |
| Tier 3 始终保留 | 透明度、颜色 / 背景过渡、焦点环、加载指示 | 可保留；不产生自运动错觉 |

**默认兜底**：`soft-card.css` 在 `prefers-reduced-motion: reduce`（及 `html[data-motion="reduce"]`）下把 `.sc` 内动画 / 过渡整体关掉（`animation: none` / `transition: none`），`tokens.css` 的兜底写法把时长压到 `.01ms`——默认全部「直接到位」，这是安全基线。若某组件确要保留 Tier 3 的纯 opacity 淡入，只能在 reduce 块内、兜底规则之后，用**同等 `!important` 的具体选择器**显式写回（否则会被 `*` 兜底压过），且只允许 `opacity` / `background-color` / `color`，时长 ≤ 200ms、不得带位移或缩放。

## 表现层（Expressive Tier）

以上 3 曲线 5 时长（100–500ms）是**核心层**的唯一动效语言。演示 / 汇报 / 落地页等需要更强张力的场景走独立的**表现层**：`<html data-surface="expressive">` 显式启用，使用 `--ex-*` 命名空间（5 时长 `.12 / .24 / .48 / .76 / 1.2s` + 错峰 `70ms` + 3 曲线 glide / sweep / pop），闭式过冲上限 12%（`--ex-ease-pop` 实测 9.78%）；核心层不得引用 `--ex-*`，表现层不得覆盖 `--ui-*`。规则、现成组件与安卓映射见 `DESIGN-EXPRESSIVE.md` 与 `references/expressive.md`，校验 `node scripts/check-expressive.mjs`。

## 禁止

- 用弹跳 / 抖动 / 闪烁强调错误或提醒。
- 用动效制造紧迫感（倒数动画、脉冲红点）。
- 同一个动作叠加两种以上效果（例如同时旋转 + 位移 + 缩放）。
- 页面切换时「整页像刷新一样」重播全部入场动画。
- 在组件或页面里写死 `cubic-bezier(...)`、`.3s`、`400ms`、裸写 `ease` / `ease-in` / `ease-out` / `ease-in-out` / `linear` 等缓动关键字，或 `z-index: 9999`（`scripts/check-css.mjs` 会拦截）。
