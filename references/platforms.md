# 平台差异：网页与安卓

本规范只服务两个端：**网页（Web / PWA / H5）** 与 **安卓**。令牌、组件外观、动效曲线、对比度、减弱动态两端完全共用；本文只规定必须分化的**交互形态与系统集成**。

安卓两种落地：**WebView 壳**（默认，单文件 HTML 装进 APK）与 **Compose 原生**（可选，令牌见 `android/DSTheme.kt`）。详细配置见 `references/android.md`。

| 场景 | 网页端 | 安卓 · WebView 壳 | 安卓 · Compose 原生（可选） |
|---|---|---|---|
| **导航** | 一级入口用底栏胶囊 `.sc-tabbar`（3–5 项）；点页签按顺序左右位移 24px（`--ui-dur-base`）；选中项 `primary-soft` 指示器 + `primary-strong` 图标文字；页签顺序固定，不因状态增减；可用 hash 直达。 | 壳**不提供**标题栏、底栏或自己的导航；全部由页面的 `.sc-tabbar` 承担。壳只把系统栏设为透明并让出安全区；底栏 `bottom: calc(14px + env(safe-area-inset-bottom))`。 | 自绘底栏：`Row` 放 `Surface(shape = CircleShape, color = surface.copy(alpha = .8f))`，高 64dp；页签 46dp；指示器 `primary-soft`。不用 Material `NavigationBar` 的默认高度与配色。 |
| **返回** | 浏览器返回优先；二级页用 `.sc-subhead` + `.sc-back`，逐级返回；弹层 `Esc` 关闭；不把返回做成跳首页。 | 系统返回键 / 手势 → 调用 `window.dsBack()`（见 `references/android.md`），按叠层从外到内关闭：全屏灯箱 → 弹层/菜单/确认框 → 全屏展开层 → 二级页/子页 → 非首页页签回首页，**只有一级首页才返回 `false` 交系统退出**。页面只准暴露 `dsBack` 这一个入口，禁止自造名字；壳不得自己 `finish()` 跳过页面层级。 | `BackHandler` 先关弹层、再回上一级；只在有未保存内容时用确认弹窗拦截。 |
| **长列表加载** | 首屏骨架用 `surface-muted` 色块，不转圈遮整页；触底前 300px 取下一页；超过 200 条显示「加载更多」；到底显示「已加载全部」；行内错误 + 重试。 | 同网页；页面本身滚动，`overscroll-behavior-y: contain`，壳 `overScrollMode = OVER_SCROLL_NEVER` 去掉边缘光晕；分页或「加载更多」，不做无限滚动叠加底栏。 | `LazyColumn` + `items(key = ...)`；末尾一行加载态 / 「加载更多」；失败行内重试，不弹窗。 |
| **表单提交** | `Enter` 提交；失焦校验；提交中按钮 `disabled` + 文案「保存中…」且宽度不变；成功用 Toast 或行内提示；失败在字段旁说明原因与下一步，超过 3 个错误在顶部汇总。 | 同网页；壳设置 `windowSoftInputMode="adjustResize"`，键盘弹起时页面收缩而不是被遮住；失败不弹原生 Alert。 | `imeAction = next / done`；`Modifier.imePadding()` 避让键盘；按钮 `enabled = !loading`；成功 Snackbar 或行内反馈。 |
| **删除确认** | 单条删除优先「移除 + 8s 撤销 Toast」；不可恢复的删除用 `.sc-sheet` 底部确认，主按钮 `.sc-btn-warn`，**点遮罩不关闭**；文案写清删除对象与数量。 | 同网页；系统返回键等同「取消」；不用原生 `AlertDialog` 覆盖页面样式。 | `AlertDialog` 两按钮（取消 / 删除）；删除按钮用 `warnInk` 或 `alert-ink`，不用满屏红色；不可恢复删除必须确认。 |
| **弹窗展示** | 底部弹层 `.sc-sheet`：`--ui-dur-enter` + `--ui-ease-emphasized` 上滑；遮罩 `--ui-overlay` 淡入 `--ui-dur-fast`；`Esc`、点遮罩、返回手势都能关；打开移焦、关闭还焦。 | 同网页；打开弹层时锁住页面滚动（`overflow: hidden` 或 `touch-action: none`）；`window.dsBack()` 先关弹层；遮罩用 `--ui-overlay`。 | `ModalBottomSheet`：顶部圆角 28dp、把手 `line-strong` 36×4dp、容器 `surface`；拖拽下滑关闭；`sheetState` 关闭后回到触发处。 |
| **底部操作栏** | 主操作优先放内容流末尾的卡片内（一屏一个 `.sc-btn-primary`）；表单型页面用吸底条：高 56 + 底部安全区 + `bg` 不透明底；主按钮整行宽或右对齐。 | 同网页；页面底部必须留 96（底栏 64 + 距底 14 + 余量）；吸底元素用 `env(safe-area-inset-bottom)`；不与 `.sc-tabbar` 同时浮在同一屏。 | `Scaffold(bottomBar = ...)` 或底部 `Row` + `navigationBarsPadding()`；主按钮 `heightIn(min = 48.dp)`；有键盘时随 `imePadding()` 上移。 |
| **手势交互** | 只依赖 hover、点击、键盘；横向滑动不承载关键操作（拖拽仅用于明确排序）；键盘可走通一屏控件。 | 系统边缘返回手势优先——页面**不做**横向滑动翻页/切页签，页签只响应点击；滚动用页面自然滚动；按压反馈沿用 `:active` 的 `scale(.95)` / `.985`；可点元素加 `touch-action: manipulation`。 | 系统返回手势、下拉刷新、Sheet 拖拽关闭；所有手势都有可见按钮替代（如返回按钮）；拖拽项提供上下移动按钮。 |

## 两端共享、不分化

- **令牌**：颜色、字阶、间距、圆角、阴影、动效曲线与时长、层级，全部以 `tokens.css` 为准。
- **组件外观**：`.sc-*` 类与 `android/DSTheme.kt` 的数值一一对应，不按端换风格。
- **无障碍下限**：文字对比 ≥ 4.5:1、图形与焦点环 ≥ 3:1、触控热区 ≥ 44（主要操作 48）、减弱动态下无位移与回弹、320px 窄屏无横向滚动。

## 网页端专有

- 键盘：`:focus-visible` 焦点环 2px `--ui-focus`，`Esc` 关闭弹层，Tab 顺序与视觉一致。
- 缩放：不设 `user-scalable=no`，200% 缩放仍可用。
- `prefers-color-scheme` 默认跟随系统，用户手动切换后以 `data-theme` 覆盖。
- 桌面宽屏 > 520px 时内容列居中，不额外加侧栏或顶栏。
- PWA 启动图标按 `DESIGN.md › App Icon` 配方：`--ui-bg` 中性底 + `--ui-primary-strong` 单色图形，512×512 附 `maskable` 版本（图形占 60–70%）；不用主色满铺底。

## 安卓端专有

- 系统返回键 / 手势必须逐级返回（见上表与 `references/android.md`）。
- 系统字体缩放 ≥ 1.15 时切到 `html[data-bigfont]`，不让 WebView 任意放大破坏版式。
- 深色由 `data-theme` 或系统主题驱动；禁止 `setForceDark` 强制反色。
- 边缘到边：系统栏透明，安全区交给 `env(safe-area-inset-*)`；启动背景取 `--ui-bg` 防白闪。

## 禁止

- 同一个产品在网页与安卓各用一套色板、圆角或动效时长。
- 壳再加一层自己的标题栏 / 底栏 / 主题色，或拦截返回键直接退出应用。
- 页面用 `window.dsBack()` 以外的自定义返回接口名（`__yuejiBack`、`qxBack` 等），或只处理部分叠层，漏掉灯箱 / 确认框 / 全屏展开层 / 二级页里的子层 / 非首页页签。
- 安卓页面依赖 hover 或横滑才能发现的隐藏操作。
- 为安卓单独改卡片圆角（28）、卡片间距（12）、底栏高度（64）或主色分工。
