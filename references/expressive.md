# 表现层（Expressive Tier）

默认柔和卡片层负责业务界面；本册负责**按需开启的表现层**：演示、汇报、落地页、活动页与产品高光时刻。核心 `tokens.css` / `soft-card.css` 保持原样，表现层用自己的 `--ex-*` 命名空间，`<html data-surface="expressive">` 显式启用才生效。

## 何时用 / 不用

| 场景 | 选择 | 说明 |
|---|---|---|
| HTML 演示 / 汇报 / 分享页 | 表现层 | 章节转场、关键数字、开场标题、收束按钮 |
| 落地页 / 活动页首屏 | 表现层 | 一个主视觉 + 一个主按钮；环境光一次性 |
| 启动 / 空态 / 成就 / 完成反馈 | 表现层（局部） | 只给高光时刻，不整站切换 |
| 表单、设置、列表、明细、结算 | **核心层** | 不启用 `data-surface="expressive"`，不取 vendor 组件 |
| 需要长时间阅读 / 高频操作的页面 | **核心层** | 动效越少越好；不要用表现层包业务页 |

## 启用方式

```html
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="soft-card.css">
<link rel="stylesheet" href="expressive-tokens.css">
<link rel="stylesheet" href="expressive.css">

<html lang="zh-CN" data-surface="expressive" data-theme="light">
```

- 页面外壳用 `.sx-*`（`.sx-wrap` / `.sx-topbar` / `.sx-hero` / `.sx-chapter` / `.sx-grid` / `.sx-tile` / `.sx-footer`）。
- 按钮、卡片、标签、徽标继续用核心 `.sc-btn-primary` / `.sc-btn-ghost` / `.sc-card` / `.sc-badge`，在同屏里只放一个 `.sc-btn-primary`。
- 深色只改 `data-theme="dark"`，大字只改 `html[data-bigfont]`；不要为表现层另写一套主题覆盖。

## 表现层令牌（`expressive-tokens.css`）

### 五档时长 + 错峰

| 令牌 | 值 | 用途 |
|---|---|---|
| `--ex-dur-tap` | `.12s` | 按压、点按即时回应 |
| `--ex-dur-step` | `.24s` | 小位移、状态替换、卡片轻浮 |
| `--ex-dur-scene` | `.48s` | 翻转、贴纸、场景切换、弹性落位 |
| `--ex-dur-hero` | `.76s` | 首屏入场、章节揭示 |
| `--ex-dur-cinematic` | `1.2s` | 长叙事、滚动驱动 |
| `--ex-stagger` | `70ms` | 错峰延迟间隔，不是时长档 |

### 三条曲线

| 令牌 | 值 | 用途 |
|---|---|---|
| `--ex-ease-glide` | `cubic-bezier(.16,1,.3,1)` | 入场、揭示、滚动推进（Ease Out Expo） |
| `--ex-ease-sweep` | `cubic-bezier(.65,0,.35,1)` | 翻转、往返、环境光漂移（Ease In Out Cubic） |
| `--ex-ease-pop` | `cubic-bezier(.34,1.56,.64,1)` | 单次弹性落位，过冲 9.8%（上限 12%；来源 DawnUI shared spring） |

### 舞台与光

| 令牌 | 说明 |
|---|---|
| `--ex-stage-bg` / `--ex-stage-ink` | 深色展台底与舞台文字；两种主题下都保持深色 |
| `--ex-stage-line` / `--ex-stage-highlight` | 舞台描边与内高光 |
| `--ex-glow-primary/gold/info` | 由核心 `--ui-primary` / `--ui-gold` / `--ui-info` 用 `color-mix()` 派生 |
| `--ex-grad-aurora` | 三层径向光，用于首屏与环境光 |
| `--ex-neon-*` / `--ex-spectrum` | v4.2 光谱 / 霓虹色与六色渐变条，固定色相、不随主色走 |
| `--ex-grad-neon-bg` / `--ex-grad-neon-text` / `--ex-grad-spectrum-ink` | 霓虹背景、深底渐变字、浅底渐变字 |
| `--ex-glow-neon-cyan` / `--ex-glow-neon-magenta` / `--ex-edge-neon` / `--ex-shadow-neon` | 霓虹外发光、描边与彩色投影 |
| `--ex-grad-sheen` | 舞台单次高光 |
| `--ex-shadow-stage` | 展台深投影 + 内高光 |
| `--ex-perspective` / `--ex-lift` / `--ex-tilt` | 透视、抬升、倾角（视觉语言令牌，供组件/动效引用） |
| `--ex-z-aurora` | 唯一新增层级值 `-1`，背景光在内容之后 |

换主色只改核心 5 个主色值，主色光感自动跟随；`expressive-tokens.css` 不允许定义任何 `--ui-*`。v4.2 起霓虹 / 光谱色为固定色相（`--ex-neon-*`），只叠加在舞台与展台上；正文对比度仍 ≥ 4.5:1，浅色主题的渐变字改用 `--ex-grad-spectrum-ink`。

## 现成组件（`expressive/vendor/`）

表现层**不自造复杂微交互**，从上游组件库取现成实现，放在 `expressive/vendor/` 并保留许可：

| 组件 | 文件 | 来源 / 许可 | 交互与适合场景 |
|---|---|---|---|
| 流体玻璃卡片 | `dawnui/glass-metrics.html` | DawnUI / PolyForm NC | drag；首屏主视觉、指标卡组 |
| 立体卡片 | `dawnui/pop-up-card.html` | DawnUI / PolyForm NC | drag；首屏权益揭示、章节开场 |
| 坠字片头 | `dawnui/free-fall.html` | DawnUI / PolyForm NC | drag；3 秒标题时刻、片头 |
| 揭开贴纸 | `dawnui/peel-reveal.html` | DawnUI / PolyForm NC | drag；隐藏权益、优惠码展示 |
| 成功率 | `dawnui/success-rate.html` | DawnUI / PolyForm NC | tap；数据汇报、指标变化 |
| 运行计数 | `dawnui/run-counters.html` | DawnUI / PolyForm NC | tap；任务状态、实时计数 |
| 入场取景框 | `dawnui/viewfinder.html` | DawnUI / PolyForm NC | drag；章节转场、场景进入 |
| 晨光粒阵 | `dawnui/dawn-signal.html` | DawnUI / PolyForm NC | drag；完成页一次性环境光 |
| 卷尺选择 | `dawnui/tape-picker.html` | DawnUI / PolyForm NC | drag · 甩动惯性；数值 / 档位选择、带落点吸附 |
| 弹弓发送 | `dawnui/sling-send.html` | DawnUI / PolyForm NC | drag · 蓄力发射；发送、提交前的力度确认 |
| 磁吸排序 | `dawnui/spring-order.html` | DawnUI / PolyForm NC | drag · 磁吸让位；任务 / 卡片重排 |
| 拉绳吊灯 | `dawnui/after-hours.html` | DawnUI / PolyForm NC | drag · 摆锤回弹；一次性开关、场景点亮 |
| 亚克力环形卡片 | `dawnui/acrylic-orbit.html` | DawnUI / PolyForm NC | drag · 半透明玻璃卡片；环形展陈、阅读进度 |
| 折扇色卡 | `dawnui/swatch-fan.html` | DawnUI / PolyForm NC | tap · 扇形色卡；配色展示、色值复制 |
| 潮汐音量 | `dawnui/wave-fader.html` | DawnUI / PolyForm NC | drag · 液面晃荡；音量 / 水位类数值 |
| 棱镜分账 | `dawnui/prism-split.html` | DawnUI / PolyForm NC | drag · 光谱分束；比例分摊、额度分配 |
| 连续打卡 | `dawnui/streak-flame.html` | DawnUI / PolyForm NC | tap · 火焰渐变；连续天数、热度 |
| 片场短讯 | `dawnui/fade-to-dust.html` | DawnUI / PolyForm NC | tap · 文字化碎屑；消息销毁、撤回 |
| 潮墨字浪 | `dawnui/ink-tide.html` | DawnUI / PolyForm NC | drag · 墨浪字形；标题、标语 |
| 聚光提示 | `dawnui/spotlight-hint.html` | DawnUI / PolyForm NC | drag · 聚光挖孔；新手引导、功能聚焦 |
| 星砂评分 | `dawnui/constellation-rating.html` | DawnUI / PolyForm NC | drag · 星光迸散；评分、收藏 |
| 唱片搓碟 | `dawnui/vinyl-scrub.html` | DawnUI / PolyForm NC | drag · 唱盘摩擦；播放进度、媒体控制 |
| 伸缩标签底栏 | `xiaxia/nav-label.html` + `nav-label/effect.js` | 夏夏 / MIT | tap + 键盘；底部导航替代 |
| 回弹滚字 | `xiaxia/count-roll.html` + `count-roll/effect.js` | 夏夏 / MIT | tap + 键盘；计数、步进、结果确认 |
| 液态玻璃开关 | `xiaxia/26-switch-glass.html` + `26-switch-glass/` | 夏夏 / MIT | tap；逐像素折射开关，暗场首选 |
| 液态玻璃管进度条 | `xiaxia/27-progress-liquid.html` + `27-progress-liquid/` | 夏夏 / MIT | drag；液面进度、流程节点 |
| 霓虹通电点赞 | `xiaxia/35-like-neon.html` + `35-like-neon/` | 夏夏 / MIT | tap；点赞、计数、结果反馈 |
| 机械翻页计数 | `xiaxia/38-count-flip.html` + `38-count-flip/` | 夏夏 / MIT | tap / drag；计数、步进、库存 |
| 北欧极简 12 件 | `xiaxia/nordic/40-nordic-*.html` | 夏夏 / MIT | 单文件控件：开关、分段、提示、抽屉、评级、色票、任务排序、色温滑盘、波形播放器、计时环、工具坞、标签 |
| Uiverse 14 件 | `uiverse/*.html` | Uiverse / MIT | 纯 CSS 外观：玻璃 / 霓虹按钮、票券与 3D 卡片、BB-8 / 主题开关、3 个加载、霓虹搜索、赛博登录 |

- 展台标准写法：`.sx-tile > .sx-tile-head + .sx-tile-stage > iframe[src="expressive/vendor/..."] + .sx-tile-note + .sx-tile-foot`。
- 直接复用上游 `README.md` 的嵌入 API 与参数（`effect.mount(canvas, options)`）；不修改 canvas 绘制逻辑。
- 同屏最多 3 个主动动效组件（演示/汇报可 4 个）；深色舞台一次只放 1 个主组件。
- 新增组件：先查上游索引有没有现成，再放入 `vendor/` 并更新 `vendor/README.md`、`THIRD-PARTY-NOTICES.md`，跑 `node scripts/check-expressive.mjs`。
- 物理类组件（甩动、磁吸、蓄力、碰撞）优先于纯装饰类；新收录的 `tape-picker` / `sling-send` / `spring-order` / `after-hours` 均自带 `prefers-reduced-motion`。
- 视觉类组件（亚克力玻璃、色卡、光谱、火焰、碎屑、墨浪、聚光、星砂、唱盘）自 v4.2 起放开收录；其中 `acrylic-orbit`、`swatch-fan`、`wave-fader`、`fade-to-dust`、`ink-tide`、`spotlight-hint`、`constellation-rating` 内置 reduced-motion，`prism-split`、`streak-flame`、`vinyl-scrub` 未内置，用于对动效敏感页面时先替换。
- v4.3 起 MIT 组件扩到 32 件：夏夏 18 件（含北欧 12 件单文件、画布 4 件）与 Uiverse 14 件纯 CSS 片段；Uiverse 外壳统一加 `prefers-reduced-motion` 关闭动画，三个 loader 只用于加载态。商用优先从 `xiaxia/` 与 `uiverse/` 选，`dawnui/` 保持非商业隔离。

## 组合配方

- **演示 / 汇报**：`viewfinder` 做章节转场 → `success-rate` / `count-roll` 揭示一个真实数字 → `.sc-btn-primary` 收束。
- **落地页 / 活动页**：`pop-up-card` 或 `peel-reveal` 揭示权益 → `dawn-signal` 一次性点亮 → `.sc-btn-primary` 转化；页面其余部分回落到核心卡片。
- **产品高光**：`count-roll` 确认结果 → `run-counters` 或轻量光效 → 不弹全屏遮罩、不打断下一步。
- **物理交互**：`tape-picker` 甩动选值 → `spring-order` 磁吸排序 → `sling-send` 蓄力发送，靠惯性与回弹讲清操作链；收束仍只留一个主按钮。
- **光谱视觉**：`prism-split` 分束 → `acrylic-orbit` 玻璃卡片或 `vinyl-scrub` 唱盘 → `swatch-fan` 色卡 / `wave-fader` 液面；霓虹背景用 `--ex-grad-neon-bg`，收束一个主按钮。
- **纯 MIT 商用**：`26-switch-glass` 玻璃开关 → `neon-search` 搜索 → `golden-ticket` 票券 / `glass-card` 玻璃卡收束，加载态用 `gears-loader`；全程不碰 `dawnui/`。

## 实现约束

1. 表现层 CSS 只动 `transform` / `opacity`；滚动揭示用 `animation-timeline: view()` / `scroll()` 渐进增强，不支持时内容默认可见。JS 物理组件（拖拽 / 惯性 / 弹簧）同样只改 `transform` / `opacity`，由 `requestAnimationFrame` 统一时钟推进。
2. 禁止无视用户操作的无休止装饰循环、错误抖动闪烁、倒数脉冲、用动效掩盖加载失败或假紧迫；用户触发的滑行、碰撞、回弹自然衰减到静止不算循环。
3. `@media (prefers-reduced-motion: reduce)` 下本层 `animation` / `transition` 全部关闭；上游组件保持其自带 reducedMotion 行为。原有 `pop-up-card`、`peel-reveal`、`run-counters`、`success-rate` 未内置 reducedMotion，用于对动效敏感的页面时先替换为已覆盖的组件。
4. 同屏一个 `.sc-btn-primary`；所有可点区域 ≥ 44px；焦点可见；iframe 加 `title`。
5. 不引外部字体 / 脚本 / CDN / 第三方动效库；上游组件全部本地文件。
6. 展示页数据必须真实；没有真实数据就写静态说明，不造指标、徽章、倒计时。
7. 物理交互不在 CSS 时长档里表达：用 `response`（建议 0.25–0.6s）与 `damping ratio`（建议 0.35–0.85）调节；允许单次过冲至 25% 与打断续接（retarget 保留速度），但松手必须可取消或回弹静止。

## 安卓接入

- **WebView 壳**：与网页共用 `showcase.html` 与 `expressive/vendor/`，无外部请求；开启硬件加速、`viewport-fit=cover`、安全区；不在壳里再套一层滚动容器。
- **Compose 原生**：见 `android/DSExpress.kt` —— `DSExpressMotion` 对应 5 时长 / 3 曲线 / 错峰 70ms；`DSExpressSpring` 取自 Stringers（MIT）`elastic-quantity-stepper`（response 0.42 / damping 0.68）与 `wallet-stack-card-peek`（response 0.50 / zeta 0.85）。
- **弱机降级**：同屏组件减到 1 个、关闭环境光、只保留一次性的状态反馈。
- 系统返回不因 iframe 或动效被拦截；需要返回语义的浮层继续用核心 `window.dsBack()`。

## 许可边界（必须保留）

| 目录 | 许可 | 商业项目 |
|---|---|---|
| `expressive/vendor/dawnui/` | PolyForm Noncommercial 1.0.0 | **不可用**（需作者授权或删除该目录） |
| `expressive/vendor/xiaxia/` | MIT | 可用，再分发保留 `LICENSE.txt` |
| `expressive-tokens.css` / `expressive.css` / 文档 / 嵌入壳 | MIT + MITNC | 可用（按仓库 LICENSE） |

DawnUI 必须保留文件头 `Required Notice: Copyright 2026 清晨方白晓 (Fang Baixiao in the morning)` 与 `dawnui/LICENSE.md`；商业交付删除 `vendor/dawnui/` 并移除 `showcase.html` 中对应 iframe。

## 自检

```bash
node scripts/check-expressive.mjs     # 令牌 / 隔离 / 字面量 / showcase / 许可 / 安卓 / 文档
node scripts/contrast.mjs             # 核心对比度 54 对
node scripts/check-tokens.mjs         # 核心令牌一致
node scripts/check-css.mjs            # 核心组件无字面量
node scripts/audit.mjs showcase.html  # 外部页面审计（如适用）
```

浏览器看 320 / 390 / 1280 × 浅 / 深 / 大字；试玩每个展台组件：可点、可拖、松手可取消、键盘可达，`prefers-reduced-motion: reduce` 下无动效。

## 提示词模板（表现层）

```text
读取 DESIGN-EXPRESSIVE.md、references/expressive.md、expressive-tokens.css 与 expressive.css。
页面显式启用：<html data-surface="expressive">；业务内容仍用核心 .sc-card/.sc-btn-*/.sc-badge。
只从 expressive/vendor/ 选现成组件（优先甩动、磁吸、蓄力等物理交互），最多 3 个主动动效（演示页可 4 个）；不手写新的微交互脚本。
使用 --ex-* 令牌（5 时长 + 3 曲线 + 错峰 70ms），不写死颜色 / 时长 / 曲线 / 圆角 / 字号；物理组件用 response / damping 参数，不套 CSS 时长。
先写一个主视觉 + 一个 .sc-btn-primary + 一句结果说明；其余内容回落到核心卡片。
保留 prefers-reduced-motion 降级、iframe title、键盘可达与来源脚注（DawnUI 标 PolyForm NC，夏夏标 MIT）。
交付前跑 node scripts/check-expressive.mjs；320 / 390 / 1280 与浅 / 深 / 大字无溢出。
```
