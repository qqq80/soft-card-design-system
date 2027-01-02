# 安卓端落地：WebView 壳与 Compose

安卓端不重新定义视觉：令牌、组件、动效全部沿用 `tokens.css` 与 `soft-card.css`（或 `android/DSTheme.kt`）。本文只规定**安卓系统如何接入这套页面**。

## 两条路线

| 路线 | 适用 | 做法 | 校验 |
|---|---|---|---|
| **WebView 壳**（默认） | 单文件 HTML 装进 APK，如清心记、鑫乐关心 | APK 里放 `assets/app/index.html`，壳只做容器与系统集成 | 本文清单 + `node scripts/audit.mjs` + `node scripts/check-backkey.mjs <页面.html> --shell <壳文件>` |
| **Compose 原生**（可选） | 需要原生控件、原生性能的页面 | 令牌取 `android/DSTheme.kt`，组件按令牌自绘 | `node scripts/check-android.mjs` |

两条路线可以并存（壳内页面 + 少量原生页），但必须使用同一套令牌值。

## WebView 壳职责

- 壳是**容器**：不注入自己的标题栏、底栏、启动页文字或主题色；页面长什么样由 HTML 决定。
- 壳负责系统集成：状态栏 / 导航栏外观、返回键、字体缩放、深色主题同步、安全区、键盘避让、窗口背景。
- 页面负责视觉与交互：`.sc-*` 组件、底栏、弹层、`window.dsBack()` 钩子。

## 壳配置清单

| 项 | 要求 | 原因 |
|---|---|---|
| 页面 viewport | `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">` | 让 `env(safe-area-inset-*)` 生效，否则底栏会贴到手势条上 |
| 色彩模式声明 | `<meta name="color-scheme" content="light dark">` | 系统控件与滚动条跟随深浅 |
| 边缘到边 | `WindowCompat.setDecorFitsSystemWindows(window, false)`；系统栏透明 | 页面背景铺满屏幕，内容不被状态栏遮挡 |
| 安全区 | 顶 `padding-top: env(safe-area-inset-top)`；底栏 `bottom: calc(14px + env(safe-area-inset-bottom))`；页面底部留 96 | 避开状态栏与手势导航条 |
| 状态栏图标 | 浅色主题 `isAppearanceLightStatusBars = true`，深色为 `false`；导航栏图标同理 | 浅底用深色图标，深底用浅色图标 |
| 窗口背景 | 启动时窗口背景 = `#F4F6F5`（深色 `#0F1210`）；WebView `setBackgroundColor` 同色 | 消除冷启动白闪与深色模式闪白 |
| 深色主题 | 不用 `WebSettings.setForceDark`（禁止强制反色）；用系统 `uiMode` 或 `prefers-color-scheme` 设 `document.documentElement.dataset.theme`，与页面手动切换共用同一令牌 | 强制反色会破坏对比度与阴影层级 |
| 字体缩放 | `settings.textZoom = 100`；`fontScale ≥ 1.15` 时给 `<html>` 加 `data-bigfont`，`< 1.15` 时移除 | 大字模式只放大 `--ui-fs-*`（约 +15%）；任由 WebView 放大 40% 会撑破卡片与底栏 |
| 返回键 | `OnBackPressedDispatcher` → 执行 `window.dsBack()`，返回 `true` 才消费，否则退出；Manifest 写 `android:enableOnBackInvokedCallback="false"` | 所有叠层（灯箱、弹层、确认框、展开层、子页、非首页页签）逐级返回，只有一级首页才退出 |
| 键盘 | `android:windowSoftInputMode="adjustResize"`；页面用 `flex` 布局，不用 `position: fixed` 输入框 | 键盘弹起时收缩页面，输入框可见 |
| 必开设置 | `javaScriptEnabled = true`、`domStorageEnabled = true` | 交互、主题与大字偏好需要 localStorage |
| 关闭缩放 | `setSupportZoom(false)`、`builtInZoomControls = false`、`displayZoomControls = false` | 页面自己按 320–520 布局；避免双指缩放破坏圆角与固定底栏 |
| 滚动 | `overScrollMode = View.OVER_SCROLL_NEVER`；页面 `overscroll-behavior-y: contain` | 去掉 Android 边缘光晕，与克制风格一致 |
| 权限 | 离线应用不申请网络、存储、定位；确需联网只加 `INTERNET` | 离线优先与隐私承诺 |
| 无障碍 | 不禁用 WebView 无障碍（让 TalkBack 读 `aria-label` / `role`）；触控热区 ≥ 44px，主要操作 ≥ 48px | 系统读屏可逐项朗读，手指可点中 |
| 页面性能 | 只用 `transform` / `opacity` 动画（见 `references/motion.md`）；不加载外部字体与脚本 | 60fps 与离线可用 |

## WebView 动效时钟与计时

- 页面 JS 的等待时长必须读 `--ui-dur-*` 令牌（`getComputedStyle(document.documentElement).getPropertyValue('--ui-dur-fast')` 等），不写死毫秒数；优先用 `transitionend` / `animationend` 事件驱动收尾。
- 补间统一用 `performance.now()` 计算进度 `t`；**不把 `requestAnimationFrame` 回调参数的时间戳与 `performance.now()` 混用**。在部分 WebView 中 rAF 时间戳可能从系统启动开始计时，与 `performance.now()` 起点不同，导致 `t` 永远小于 1、动画无法结束（例如轮播点「下一张」后无限循环）。
- 需要动画完成时，先查 `matchMedia('(prefers-reduced-motion: reduce)')` 与 `html[data-motion="reduce"]`，命中则直接落终态并跳过补间。
- `node scripts/audit.mjs <页面.html>` 会对裸写 `setTimeout` 毫秒数、混用两种时钟给出 P1 提示（`--strict` 下视为失败）。

## 返回键约定

### A1–A6 核心条款（单一栈权威）

对照 AndroidX Navigation 的「固定起始目的地 / 单一返回调度 / `NavOptions` 栈卫生 / 出栈即清状态」原则，只采纳与单 WebView + 单文件 HTML 适配的部分；**不引入 `NavController` + `NavHost` 托管 HTML 页**（再建一套原生栈正是双栈失步的根因），也不注入原生 Up / 标题栏。

**A1 · 单一栈权威**：前端页面与叠层栈是返回顺序的**唯一真相**。原生壳不得维护独立页面栈，不得在前端仍有可消费层时自行 `finish()` 或双击退出；只在 `OnBackPressedDispatcher` 注册一个带 `LifecycleOwner` 的 `OnBackPressedCallback`，回调内仅调用 `window.dsBack()`，且只有返回 `"true"` 才消费，返回 `"false"` 才交系统退出。禁止 `KeyEvent.KEYCODE_BACK` 与覆写 `Activity.onBackPressed()`；`AndroidManifest.xml` 维持 `android:enableOnBackInvokedCallback="false"`（标准 WebView 给不出跨叠层预览，若未来拆为多 WebView 或 Compose 多目的地再评估 Predictive Back）。

**A2 · 固定起始目的地与深链祖先栈**：唯一首页页签是栈底。通知 / 深链直达子页时不得把子页压成栈底：要么先合成「首页 → 祖先 → 目标」的确定性祖先栈，要么先落地首页再进入目标子页；从该子页按返回必须逐级回到祖先与首页，而不是退出应用。

**A3 · 栈卫生**：切页签不累积历史（重复点击当前页签不压栈）；从非首页页签返回先回首页页签；线性流程完成后收掉流程中间层，不留「返回又回到已完成表单」的幽灵层；`dsBack()` 返回 `false` 只允许发生在一级首页且无打开层，此时交系统退出，任何情况下不得出现空白 WebView。

**A4 · 叠层集中登记**：所有可打开层（灯箱、弹层 / 菜单 / 确认框、全屏展开层、子页、非首页页签，以及空态 / 失败态里的弹层）集中登记为**一张后进先出的叠层清单** `window.DS_LAYERS`，每个可打开层在最外层元素标 `data-ds-layer="<id>"`；`window.dsBack()` 按清单关闭最上层并返回 `true`，`window.dsCanGoBack()` 由同一张清单派生。禁止散落 `if` 判断导致漏层；新增任何浮层必须同时登记进清单与逐层回归用例。

**A5 · 异步与防连点**：关闭动作完成前不得返回 `false`；壳以 `String(window.dsBack()) === "true"` 判定消费。`backPending` 只用于阻止同一帧重复触发，**不得**在挂起期内把后续返回降级为 `finish()`。破坏性确认弹层响应返回键等同「取消」，不执行确认回调。

**A6 · 状态随栈清理与进程重建**：关闭浮层 / 子页时同步清理该层的 `is-open`、焦点、滚动锁与一次性结果（对应 `NavBackStackEntry` 出栈即销毁语义）。进程重建不恢复半截历史，统一回到固定起始页，避免原生与前端恢复出不同栈。

**A7 · 就绪与同步时序（双通道不竞态）**：壳与页面之间的返回契约有两条独立时序，必须各自闭合：

1. **就绪判定**：壳以 `pageReady` 标记页面是否完成加载（`WebViewClient.onPageFinished` 置 `true`）；`handleOnBackPressed()` 调用 `window.dsBack ? String(window.dsBack()) : 'pending'`，**只有回调结果 `"true"` 才消费、`"false"` 且 `pageReady === true` 才 `finish()`**；结果 `'pending'` / 异常 / 页面未就绪时忽略本次返回并等待 `onPageFinished`，不得把「脚本还没定义 `dsBack`」误判成首页直接退出。
2. **拦截态同步**：`onPageFinished` 只负责首次同步，**不能把 `syncBackEnabled()` 只挂在它上面**——单文件 HTML 的页内换页 / 浮层开关不触发 `onPageFinished`，壳的 `backCallback.isEnabled` 会停留在旧值。壳通过 `addJavascriptInterface` 暴露唯一无参桥 `dsBackBridge.sync()`（内部 `web.post { syncBackEnabled() }`）；页面定义 `window.dsNotifyBack()` 转发到该桥，并在**每次叠层打开 / 关闭 / 切页 / 页内跳转后**调用一次（无壳时静默返回，浏览器单独打开不报错）。禁止在 `onPageFinished` 之外另建一套原生栈判断，也禁止让 `dsBack()` / `dsCanGoBack()` 自行回调壳造成递归。

### 唯一入口与叠层顺序

**唯一入口**：页面只暴露 `window.dsBack()`、`window.DS_LAYERS`、`window.dsCanGoBack()` 与 `window.dsNotifyBack()`，壳只调用 `window.dsBack()` 并只消费 `dsBackBridge.sync()` 的同步请求。**禁止自造接口名**（`__yuejiBack`、`qxBack`、`androidBack` 之类）——改版重写页面时最容易把接口丢掉或改名，壳收不到 `true` 就直接退出，这是反复出过的问题。

`dsBack()` 按叠层**从最上层到最底层**逐级消费，下面的层一屏都不能漏；任何一层打开时都返回 `true` 并关掉该层，不跳首页、不退出：

| 顺序 | 叠层 | `dsBack()` 行为 | 返回 |
|---|---|---|---|
| 1 | 全屏查看层：灯箱、看图放大、全屏预览 | 收起该层，留在出发页与原来的滚动位置 | `true` |
| 2 | 模态弹层：底部 `.sc-sheet`、对话框、更多菜单、确认框 | 关闭弹层；破坏性确认等同「取消」；焦点还原到触发按钮 | `true` |
| 3 | 全屏展开层：弧形展开、扇形展开、详情展开 | 收回到进入前的列表 | `true` |
| 4 | 二级页 / 子页 / 设置子页（含子页里再打开的弹层先关弹层） | 回上一级，不是回首页 | `true` |
| 5 | 多页签应用的非首页页签 | 回到首页页签 | `true` |
| 6 | 一级首页，且没有任何打开层 | 不处理，交系统退出 | `false` |

- 判定顺序必须按上表从最上层往下；**不要只判断主视图，也不要只判断一个弹层**。
- 叠层状态集中登记为 `window.DS_LAYERS`（与 HTML 的 `data-ds-layer` 一一对应），**新增任何浮层必须同时登记进清单**；不允许出现「新加了弹层 / 灯箱，但返回键没接」。
- 每个可打开的浮层都要能用返回键关闭，包括失败态、空态里的弹层。
- 清单最多承载**两级**返回链（一级页面 + 二级浮层 / 子页），不得出现第三层子页链；层级规则见 `DESIGN.md › Layout`。

```js
// 最小实现：唯一叠层清单按后进先出登记，dsBack 与 dsCanGoBack 共用同一份状态
// HTML 中每个可打开层的最外层元素标 data-ds-layer="<id>"
window.DS_LAYERS = [
  { id: 'lightbox', isOpen: isLightboxOpen, close: closeLightbox },       // 1 灯箱 / 全屏预览
  { id: 'sheet',    isOpen: isSheetOpen,    close: closeSheet },          // 2 弹层 / 菜单 / 确认框
  { id: 'expanded', isOpen: isExpandedOpen, close: closeExpanded },       // 3 全屏展开层
  { id: 'subpage',  isOpen: isSubOpen,      close: closeSub },            // 4 二级页 / 子页
  { id: 'tab',      isOpen: () => activeTab !== HOME_TAB, close: () => switchTab(HOME_TAB) } // 5 非首页页签
];
window.dsCanGoBack = function () {
  return window.DS_LAYERS.some(function (l) { return l.isOpen(); });
};
window.dsBack = function () {
  for (var i = 0; i < window.DS_LAYERS.length; i++) {
    var layer = window.DS_LAYERS[i];
    if (layer.isOpen()) { layer.close(); return true; }
  }
  return false; // 6 只有一级首页才退出
};
```

壳侧约束：

- `OnBackPressedDispatcher` 注册**唯一**一个 `OnBackPressedCallback(this)`，回调内仅调用 `window.dsBack()`，**只有返回 `"true"` 才消费**；返回 `"false"` 且 `pageReady === true` 才退出，`'pending'` / 脚本未定义 / 执行异常一律忽略等待，不因加载竞态误退出。
- 每次页内跳转 / 浮层开关 / 页面加载完成后同步一次 `backCallback.isEnabled = Boolean(window.dsCanGoBack && window.dsCanGoBack())`（`onPageFinished` 只做首次同步，页内变化由 `dsBackBridge.sync()` 触发），壳不自行判断「是否首页」，避免双栈漂移。
- 不要用 `finish()` / 双击退出作为默认动作；不要用原生 Alert 覆盖页面弹层；不要用 `prompt()` 弹原生对话框。
- 异步回调可以防连点（`backPending`），但第二次返回不能因此退成「直接退出」。
- targetSdk 33+ 在 `AndroidManifest.xml` 显式写 `android:enableOnBackInvokedCallback="false"`，保证返回始终走 `OnBackPressedDispatcher`，不被预测性返回绕过。
- 破坏性确认弹层同样响应返回键，等同「取消」，不直接确认。

交付前必做（两条都过才允许出包）：

1. 静态检查：`node scripts/check-backkey.mjs <页面.html> --shell <MainActivity.java|kt>`，必须 0 条 P0（页面实现了 `window.dsBack()` 与唯一叠层清单及 `window.dsNotifyBack()`、无自定义返回接口名、壳只调 `dsBack` 且 `isEnabled` 由 `dsCanGoBack()` 派生、有 `dsBackBridge.sync()` 同步入口与 `'pending'` 就绪保护）；并跑 `node scripts/check-hierarchy.mjs <页面.html>` 交叉校验清单与页面层级、`node scripts/check-semantics.mjs <页面.html>` 校验交互语义。
2. 逐层回归：`node scripts/check-backkey-runtime.mjs <页面.html>` 对**每一个** `DS_LAYERS` 项各按一次系统返回，断言「该层关闭 且 仍停在原页」及 `dsNotifyBack()` 触发同步；再回到一级首页按返回才退出。新增浮层必须加进同一轮回归（可用无头浏览器调用 `window.dsBack()` 断言返回值与页面状态）。

常见反例（都真实发生过）：重写页面时把返回接口删掉或改成自定义名，壳拿不到 `true` 直接退出；写了 `dsBack()` 但只判弹层，漏了灯箱 / 全屏展开层 / 子页里的设置项 / 非首页页签，在那些位置按返回仍然退出。

## 最小壳代码

```kotlin
package design.softcard.shell

import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.enableEdgeToEdge
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsControllerCompat

class MainActivity : ComponentActivity() {
    private lateinit var web: WebView
    private var pageReady = false

    // A7 唯一同步桥：页面在每次叠层 / 换页变化后调用 window.dsNotifyBack()
    private inner class DsBackBridge {
        @JavascriptInterface
        fun sync() { web.post { syncBackEnabled() } }
    }

    private val backCallback = object : OnBackPressedCallback(true) {
        override fun handleOnBackPressed() {
            web.evaluateJavascript("window.dsBack ? String(window.dsBack()) : 'pending'") { result ->
                if (result == "\"true\"") {
                    syncBackEnabled()
                } else if (result == "\"false\"" && pageReady) {
                    finish()
                }
                // 'pending' / 异常 / 页面未就绪：忽略本次返回，等待 onPageFinished
            }
        }
    }

    // 每次页内跳转 / 浮层开关 / 页面加载完成后调用；isEnabled 由前端叠层清单派生
    private fun syncBackEnabled() {
        web.evaluateJavascript("Boolean(window.dsCanGoBack && window.dsCanGoBack())") { result ->
            backCallback.isEnabled = result == "true"
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)

        web = WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.textZoom = 100            // 大字走 data-bigfont，不靠 textZoom
            settings.setSupportZoom(false)
            settings.builtInZoomControls = false
            settings.displayZoomControls = false
            overScrollMode = View.OVER_SCROLL_NEVER
            setBackgroundColor(0xFFF4F6F5.toInt()) // 与 --ui-bg 浅色一致，防白闪
            addJavascriptInterface(DsBackBridge(), "dsBackBridge")
            webViewClient = object : WebViewClient() {
                override fun onPageFinished(view: WebView?, url: String?) {
                    pageReady = true
                    syncBackEnabled()
                }
            }
            loadUrl("file:///android_asset/app/index.html")
        }
        setContentView(web)
        onBackPressedDispatcher.addCallback(this, backCallback)

        WindowCompat.setDecorFitsSystemWindows(window, false)
        WindowInsetsControllerCompat(window, window.decorView).isAppearanceLightStatusBars = true
    }
}
```

- 布局文件里给 WebView 设 `android:fitsSystemWindows="false"`，宽高 `match_parent`。
- 系统字体变化时（`onConfigurationChanged`）补一句：`fontScale >= 1.15` → `document.documentElement.setAttribute('data-bigfont','')`，否则 `removeAttribute('data-bigfont')`。
- 深色切换同理：`document.documentElement.dataset.theme = isDark ? 'dark' : 'light'`，或在页面里只靠 `@media (prefers-color-scheme: dark)` 跟随（两者选一，不混用）。

## Compose 原生（可选）

令牌对象在 `android/DSTheme.kt`，与 `tokens.css` 一一对应；改完令牌跑 `node scripts/check-android.mjs`。

| 页面元素 | Compose 写法（取 `val c = dsColors()`） |
|---|---|
| 页面底 | `Surface(color = c.bg) { ... }` + 内容列 `padding(horizontal = DSSpace.gutter)` |
| 卡片 | `Surface(shape = RoundedCornerShape(DSRadius.lg), color = c.surface, shadowElevation = 6.dp) { Column(Modifier.padding(16.dp, 20.dp)) }` |
| 主按钮 | `Button(onClick, shape = CircleShape, colors = ButtonDefaults.buttonColors(containerColor = c.primaryStrong, contentColor = c.onPrimary)) { Text("保存", style = DSType.body) }`，最小高 48dp |
| 次按钮 | `FilledTonalButton(shape = CircleShape, colors = ButtonDefaults.filledTonalButtonColors(containerColor = c.surfaceMuted, contentColor = c.ink2))` |
| 步进器 | 自绘 `Row(Modifier.height(48.dp).clip(CircleShape).background(c.surfaceMuted), verticalAlignment = Alignment.CenterVertically)`：两侧圆按钮视觉 40dp、点击热区 44dp（`Modifier.size(44.dp)` 内画 40dp 圆形，再用 `padding(2.dp)` 扩出透明边界），中间 48×40dp 等宽数字输入；到 min/max 时对应按钮 `enabled = false`，用 `SemanticsProperties` 暴露当前值与上下界，对应网页 `aria-valuenow` / `aria-valuemin` / `aria-valuemax`；到限禁用态去浮起阴影并补 1dp `line` 描边（不只降透明度）；按压 `scale(.94)` + 数值轻弹（过冲 ≤6.5%）；长按 `DSMotion.enter` 后连发（`DSMotion.fast` → `DSMotion.press`，到限 / 移出 / 失焦即停，松手不额外跳步）；键盘 ↑↓ / PageUp / PageDown / Home / End 与失焦夹紧规则同 `examples/example.html` 的 `initStepper` |
| 底栏 | 自绘 `Surface(shape = CircleShape, color = c.surface.copy(alpha = .8f))` 高 64dp；不用 Material `NavigationBar` |
| 弹层 | `ModalBottomSheet(shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp), containerColor = c.surface, scrimColor = c.overlay)` |
| 动效 | `tween(DSMotion.base, easing = DSMotion.easeStandard)`；长位移用 `DSMotion.slow + easeEmphasized`；回弹用 `DSMotion.slow + easeSpring`；系统「移除动画」开启时直接切到终态 |
| 大字 | 读 `LocalDensity.current.fontScale`；≥ 1.15 时字号乘 1.15（对应 `data-bigfont`），圆角、间距、底栏高度不变 |

### 步进器长按连发（Compose 交互参考）

网页端 `examples/example.html › initStepper` 的连发在 Compose 用 `Modifier.pointerInput(step, min, max) { awaitPointerEventScope { ... } }` 实现，状态顺序保持一致：

1. 收到 `PointerEventType.Press` 后启动 `waitForLongPress(DSMotion.enter.toLong())`；等待期内抬起走一次单击 `onStep(dir)`，指针移出 44dp 热区或收到 `PointerEventType.Cancel` 立即停止计时。
2. 等待期结束进入连发循环：前 5 次 `delay(DSMotion.fast.toLong())`、之后 `delay(DSMotion.press.toLong())`；每次 `onStep(dir)` 前检查是否已到 `min` / `max` 或指针离开热区，到限即停。
3. 用局部变量标记 `repeated`：连发启动后抬起不再执行单击，避免松手多跳一步；键盘焦点下 `↑↓` / `PageUp` / `PageDown` / `Home` / `End` 与失焦夹紧同网页端，不经过指针连发分支。
4. 系统「移除动画」开启时数值轻弹与按压缩放直接切终态，连发行为本身保留；等待与间隔只取 `DSMotion.enter` / `DSMotion.fast` / `DSMotion.press`，不在业务代码里裸写毫秒数。

## 启动图标（adaptive icon）

按 `DESIGN.md › App Icon` 配方落地，**禁止拿 `primaryStrong` 满铺当背景层**：

| 层 | 值 |
|---|---|
| `ic_launcher_background` | `#F4F6F5`（`values-night`：`#0F1210`） |
| `ic_launcher_foreground` | 单色矢量，`primaryStrong`（浅 `#2A5D8F` / night `#8CBCDF`），本体居中占约 60%，四周留 safe zone |
| `ic_launcher_monochrome` | 与 foreground 同一矢量，交给系统主题着色 |

- 图形风格：粗线条、圆角端点、单一符号 / 首字母；不加渐变、阴影与第二色。
- day / night 两套资源都要出；深色模式桌面不应出现刺眼白块或大片主色。

## 验收清单

- [ ] 返回键逐层返回：全屏查看层 → 弹层/确认框 → 全屏展开层 → 子页 → 非首页页签 → 一级首页才退出；`window.dsBack()` 是唯一入口，无自定义接口名；所有可打开层都登记在 `window.DS_LAYERS` 并标 `data-ds-layer`，壳的 `isEnabled` 由 `dsCanGoBack()` 派生；每次叠层 / 换页变化都调用 `window.dsNotifyBack()` 经 `dsBackBridge.sync()` 同步，未就绪时 `'pending'` 不误退出；每个可打开叠层都实测过一次返回
- [ ] `node scripts/check-backkey.mjs <页面.html> --shell <壳文件>` 与 `node scripts/check-hierarchy.mjs <页面.html>`、`node scripts/check-semantics.mjs <页面.html>` 均 0 条 P0（`examples/example.html` 提供 `DS_LAYERS` + `dsBack` + `dsCanGoBack` + `dsNotifyBack` 逐级返回的参考实现，CI 门禁会检查它不回归；业务出包时仍需带 `--shell` 对真实壳源码检查并逐层实测返回）
- [ ] 系统字体调到 1.3 后页面进入大字模式，320px 宽无横向滚动、无文字裁切
- [ ] 系统深色切换后页面跟随，无白底闪烁；状态栏图标颜色正确
- [ ] 边缘到边：底栏位于手势条上方 14px，内容不被状态栏遮挡
- [ ] 键盘弹起时输入框可见，提交按钮不被遮住
- [ ] 无边缘光晕；双指无法缩放页面；`localStorage` 可持久化
- [ ] 点击热区 ≥ 44px，主要操作 ≥ 48px；TalkBack 能读出图标按钮名称
- [ ] 启动图标为「浅底 + 主色图形」：background 用 `#F4F6F5` / `#0F1210`，foreground 单色主色；无主色满铺底（见 `DESIGN.md › App Icon`）
- [ ] `node scripts/audit.mjs` 对页面 HTML 无 P0（`examples/example.html` 由 CI 门禁自动审计）；`node scripts/check-android.mjs` 通过（用了 Compose 令牌时）
