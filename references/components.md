# 组件规范

`soft-card.css` 是这些组件的现成实现（容器加 `.sc`）；`index.html` 第 06 节有同款活样例。实现与本文冲突时以本文数值为准并修 `soft-card.css`。所有组件：不描边、无重投影、按压有反馈、支持 `:focus-visible`。

缺组件模式或想要现成参考：先按 `references/upstream.md` 去上游（Stringers / 夏夏 / DawnUI / Vela UI）取，只借结构与状态顺序；数值仍以本文与 `soft-card.css` 为准，上游资产不入库。

通用尺寸约定：

- 可点区域不小于 44×44（`--ui-tap-min`）；视觉可以更小，用透明热区补。
- 圆角只用四档：12 / 16 / 28 / 999（圆形用 50%）；不再有 24 / 18 / 22 / 32 这类派生档。
- 禁用态用 `opacity: .45` 且 `cursor: not-allowed`，不换颜色（保持文字可读）。
- 所有图标：`fill:none; stroke:currentColor; stroke-width:1.8–2.1; stroke-linecap/join:round`。

## 卡片

- `.sc-card`：`surface` 底、28 圆角（`--ui-radius-lg`）、`--ui-shadow-card`、无描边、内边距 16 20；卡片之间 12。
- 卡片内直接写标题用 `<b>`（15px / 800）与说明 `<p>`（12px / `ink-3`）；需要更小层级时用 `surface-muted` 区块，不要再嵌一张 `.sc-card`。
- 卡片只在 `bg` 上浮起；深色下靠底色差与加深的阴影分层，不补亮色描边。
- 卡片的可点整体（如整卡入口）用 `<button class="sc-card">` 或把点击区留给行内的 `.sc-row`，按压缩放 0.985–0.99。
- 禁止：1px 灰描边、重投影、直角或 16px 以下圆角当卡片、卡片内再套卡片。

## 按钮

| 类名 | 规格 | 使用场景 |
|---|---|---|
| `.sc-btn-primary` | 高 48、胶囊（`--ui-radius-full`）、内边距 0 24、15px / 700、`primary-strong` 底 + `on-primary` 字、柔影 `0 10px 22px primary/28%` | 一屏只有一个主要操作 |
| `.sc-btn-ghost` | 高 44、胶囊、内边距 0 20、13px / 600、`surface-muted` 底 + `ink-2` 字；`::before` 透明热区补到 48 高 | 次要操作、取消 |
| `.sc-btn-warn` | 高 48、胶囊、内边距 0 16、13px / 700、`surface-muted` 底 + `warn-ink` 字 | 删除、清除等危险操作；不用满屏红色 |

状态：按压 `scale(.95)`，`0.10s`（`--ui-dur-press`）内按下，松手走 `0.40s`（`--ui-dur-slow`）spring 回弹。用户按下期间不移动按钮位置。

禁止：在一屏放两个 `.sc-btn-primary`；用 `primary`（中明度）当按钮底放白字（浅色下 3.35:1 不足）；给按钮加 1px 描边。

## 标签 · 徽标 · 横幅

- **可选标签** `.sc-chip`：12px / 600、内边距 8 12、胶囊、`surface-muted` 底 + `ink-2` 字；选中 `.on` 用 `primary-strong` 底 + `on-primary` 字 / 700。一组用 `.sc-chips` 包裹，间距 8，可换行。
- **徽标** `.sc-badge`：12px / 700、内边距 8 12、`primary-soft` 底 + `primary-strong` 字。变体 `.gold`（金色 16% 混 `surface` 底 + `gold-ink` 字）、`.warn`（警示 14% 混 `surface` 底 + `warn-ink` 字）。
- **横幅** `.sc-banner`：圆角 28、内边距 12 16、13px / 1.5、`primary-soft` 底 + `primary-strong` 字；内嵌按钮为 `surface` 底、12px / 700、胶囊。横幅只用于「告知 + 一个动作」，不叠加多个操作。

## 分段 · 开关 · 输入 · 步进器

- **分段** `.sc-seg`：`surface-muted` 胶囊槽、内边距 4、间隙 0；按钮等分、内边距 12 0、13px / 600、`ink-3`；选中按钮 `surface` 底 + `primary-strong` 字 / 700 + `shadow-sm`。2–4 项；超过 4 项改用标签或列表。
- **开关** `.sc-switch`：42×24 轨道、圆点 18（`--ui-knob`）、`::before` 透明热区 48×48、`role="switch"` + `aria-checked`；关 = `line` 底，开 = `primary` 底，圆点右移 18px（`0.40s` spring）。
- **输入框** `.sc-input`：无边框、`surface-muted` 底、圆角 16、内边距 12 16、13px；占位符 `ink-3`；聚焦 `2px primary-2` 外框偏移 2。多行用 `textarea.sc-input`；输入区不只靠占位符说明（要有可见标签或 `aria-label`）。
- **主题切换** `.sc-theme-toggle`：`<label>` 包隐藏 `<input type="checkbox" role="switch">` + `.sc-theme-toggle__track`（48×28、`surface-muted` 底 + `shadow-sm`）与 `.sc-theme-toggle__knob`（20×20 圆点，内叠日 / 月两枚 12px 描边图标）。关闭 = 日 icon、`knob` 底 + `ink-2` 图标；开启 = 轨道 `primary-soft` 底、滑块右移 20px（`0.40s` spring）且换 `primary-strong` 底 + `on-primary` 图标，日月图标旋转 ±80° 并缩放 0.6 → 1（`0.40s` emphasized）；`data-size="sm"` 为 40×24 紧凑变体。焦点环画在轨道上（`input:focus-visible + .sc-theme-toggle__track`）；禁用态 `opacity: .45`。语义与交互顺序参考 Vela UI `theme-toggle`（MIT），数值与配色按本规范重写。

- **数字输入**：`.sc-input[type="number"]` 与 `.sc-step-input` 隐藏浏览器自带的上下 spinner（`appearance: textfield`，并隐藏 `::-webkit-inner-spin-button` / `::-webkit-outer-spin-button`）；不把原生 spinner 当步进器用。需要加减调节时用 `.sc-stepper`。
- **步进器** `.sc-stepper`：数量、份数、随机数范围等小整数微调，替代原生 number spinner 与自拼加减按钮。
  - **外观**：`inline-flex`、高 48、胶囊圆角（`--ui-radius-full`）、`surface-muted` 底、内边距 4、间隙 4，整组宽约 144。两侧 `.sc-step-btn` 40×40 圆形、`surface` 底 + `primary-strong` 线性图标（18px / stroke 2 / 圆头）、`shadow-sm`、`::before` 透明热区补到 44×44（`inset: -2px`）；中间 `.sc-step-input` 48×40、透明底、数字 15px / 700、居中、`font-variant-numeric: tabular-nums`、无边框。
  - **结构**（`data-min` / `data-max` / `data-step` 写在根上）：

    ```html
    <div class="sc-stepper" role="group" aria-label="生成数量" data-min="1" data-max="20" data-step="1">
      <button class="sc-step-btn" type="button" data-dir="-1" aria-label="减少数量">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>
      </button>
      <input class="sc-step-input" type="text" inputmode="numeric" pattern="[0-9]*"
        role="spinbutton" aria-label="生成数量" aria-valuemin="1" aria-valuemax="20" aria-valuenow="5" value="5">
      <button class="sc-step-btn" type="button" data-dir="1" aria-label="增加数量">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
      </button>
    </div>
    ```

  - **行为**：单击按钮 ±`step`；按住按钮 `--ui-dur-enter`（0.50s）后开始连发，前 5 次间隔 `--ui-dur-fast`（0.20s）、之后加速到 `--ui-dur-press`（0.10s）；到上下限、指针移出、取消或失焦立即停，连发后的松手 `click` 不再多跳一步；`↑` / `↓` ±`step`，`PageUp` / `PageDown` ±10×`step`，`Home` / `End` 直达 min / max；聚焦全选便于直接键入，`input` 事件即时过滤非数字；`Enter` 或失焦时解析并夹紧到 `[min, max]`，空值 / 非数字恢复上一个有效值；`aria-valuenow` 随值同步。允许负数时把输入改为 `inputmode="decimal"` 并去掉 `pattern`。
  - **边界与禁用**：值 ≤ `min` 时减号 `disabled`，值 ≥ `max` 时加号 `disabled`；整组禁用时按钮与输入全部 `disabled`，`cursor: not-allowed`。按钮禁用态不只靠透明度：去浮起阴影、底改 `surface-muted`、补一圈 `inset 0 0 0 1px var(--ui-line)` 静态描边，让不可点有形状语义。
  - **动效**：悬停 `shadow-md`；按压与连发期间 `scale(.94)` + 内凹描边走 `--ui-dur-press`（`.1s`）`standard`，松手走 `--ui-dur-slow`（`.4s`）`spring` 回弹；数值变化（含点到底界的无变化点击）给输入一次 `scale(.96 → 1.03 → 1)` 轻弹，走 `--ui-dur-fast`（`.2s`）`spring`，过冲 3% ≤ 6.5%。只动 `transform` / `opacity`，减弱动态下由全局 kill-switch 关闭；连发计时从 `--ui-dur-*` 派生，不写额外时长 / 曲线或裸毫秒数。按压 / 数值反馈思路参考 Vela UI `like-button` / `slider-range`（MIT），数值与曲线落回本系统令牌。
  - **禁止**：用原生 number spinner 或自拼 32px 文字按钮、写死颜色 / 圆角 / 间距、到界限仍可点、越界或空值提交。参考实现见 `examples/example.html` 的 `initStepper`。

## 列表与二级页头

- **列表** `.sc-list`：`surface` 底、圆角 28、`shadow-card`、溢出裁切；列表项 `.sc-row` 最小高 62、内边距 12 16、`1px line` 分隔（末项无）。
- **行内结构**：
  - `.sc-r-ico` 34×34、圆角 12、`primary-soft` 底，图标 18px、`stroke: primary`；**可选**——只给需要快速扫读区分的行，纯文字行直接 `.sc-r-txt` + `.sc-chev`（见 `references/checklists.md › 反 AI 味底线`）；
  - `.sc-r-txt` 主文案 15px / 600，副文案 `small` 12px / `ink-3` 单行省略；
  - `.sc-chev` 16px、`ink-3`、不透明度 0.7，按压时右移 3px。
- **二级页头** `.sc-subhead`：返回按钮 `.sc-back` 40×40 圆形（`surface` 底 + `shadow-sm` + 1px `line` 70% 混色环）、标题 23px / 800、副标 12px `ink-3`。返回按钮必须带可访问名（`aria-label="返回"`）。

## 底部弹层

`.sc-sheet`：`surface` 底、顶部圆角 28、内边距 12 20 24、上向阴影 `0 -10px 40px ink/16%`；把手 `.sc-sheet-bar` 36×4、`line-strong`、下边距 12；标题 17px / 800；说明 12px `ink-3`。

行为要求：

- 从底部滑入（`0.50s` emphasized），遮罩 `--ui-overlay` 淡入 `0.20s`。
- 点遮罩、`Esc`、返回手势都能关闭；打开后焦点移入弹层，关闭后回到触发元素。
- 弹层高度不超过视口 85%，内容可滚动；底部留安全区。

## 底部悬浮胶囊

`.sc-tabbar`：高 64、胶囊圆角（`--ui-radius-full`）、左右内边距 4、页签间隙 4、`surface` 80% + `backdrop-filter: blur(22px) saturate(1.5)`、`--ui-glass-shadow`；距屏幕左右各 14、距底 14 + 安全区。

- 3–5 个页签；每项高 46、图标 21px / 描边 1.9、文字 11px / 600（选中 700）、`ink-3` → 选中 `primary-strong`。
- 指示器 `.sc-tab-ind`：绝对定位、高 46、圆角 999、`primary-soft` 底，在页签间 `0.40s` 滑动（`--ui-dur-slow` + `--ui-ease-standard`）；JS 用 `offsetLeft` / `offsetWidth` 设置 `left` 与 `width`。
- 选中图标播放一次 `scTabPop`（`0.5s` spring，0.82 → 1.065 → 1，过冲 6.5%）。
- **常驻**：不随滚动收缩、隐藏或改高度。再点当前页签回到顶部（由项目实现）。

## 顶部页名胶囊

`.sc-toppill`：左点 6×6 主色圆点、13px / 700、内边距 8 16 8 12、胶囊、`surface` 74% + `blur(20px) saturate(1.5)`、自算玻璃阴影。只在页面滚动超过 120px 后出现，显示当前页名，点击回到顶部；有吸顶区或弹层时不启用。

## 通知堆叠（Toast）

`.sc-toast-stack` + `.sc-toast`：用于「操作已完成」的轻量反馈，不打断当前页面；长时间阅读与表单页不用。

- 容器固定底部居中、距底 24 + 安全区、宽 `min(360px, 86vw)`、`z-index: var(--ui-z-toast)`、`pointer-events: none`；子项 `pointer-events: auto`。
- 单项 `.sc-toast`：28 圆角、`surface` 底、`--ui-shadow-lg`、无描边、内边距 12 16；16px 状态圆点 + 15px / 700 标题（`.sc-toast__title`）+ 12px / `ink-3` 说明（`.sc-toast__desc`，可选）+ 44×44 关闭按钮（`.sc-toast__close`）。三态：`info` → `--ui-info`、`success` → `--ui-primary`、`error` → `--ui-warn`（浅暖，不用大红大叉）。
- 状态顺序：JS 插入时先带 `.is-entering`（`opacity: 0` + 下移 16px + `scale(.95)`），下一帧移除走 `0.40s` spring 入场；非最新项下沉 4px、`scale(.97)`、`opacity: .68` 形成堆叠；退出加 `.is-leaving`（`0.20s` standard 淡出下移）后再移除节点。
- 最多同时 3 条（超出丢弃最早一条）；自动消失时长由项目定，但**必须从 `--ui-dur-*` 令牌读取**（`getComputedStyle`），退出节点等待时长也读 `--ui-dur-fast`，不裸写毫秒数。暂停计时：悬停或聚焦时清除定时器，移出后按剩余时间续计。
- 无障碍：容器 `role="region" aria-label="通知" aria-live="polite"`，单项 `role="status"`（`error` 用 `role="alert"`），关闭按钮 `aria-label="关闭通知"`；状态不只靠圆点颜色，要有文字标题。
- 规范克制：不加速度条（避免为线性计时引入第 4 条曲线），不用弹跳 / 闪烁强调。交互顺序参考 Vela UI `toast-stack`（MIT），样式与令牌按本规范重写。

## 组件对照表

| 规范页类名（文档站内联） | `soft-card.css` 导出类名 |
|---|---|
| `.card-ui` | `.sc-card` |
| `.btn-primary` / `.btn-ghost` / `.btn-warn` | `.sc-btn-primary` / `.sc-btn-ghost` / `.sc-btn-warn` |
| `.chip` / `.chips` | `.sc-chip` / `.sc-chips` |
| `.badge` / `.badge.gold` / `.badge.warn` | `.sc-badge` / `.sc-badge.gold` / `.sc-badge.warn` |
| `.banner` | `.sc-banner` |
| `.seg` | `.sc-seg` |
| `.switch` | `.sc-switch`（`aria-checked="true"` 代替 `.on`） |
| `.theme-toggle` | `.sc-theme-toggle` |
| `.toast-stack` / `.toast` | `.sc-toast-stack` / `.sc-toast` |
| `.list-demo` / `.row` / `.r-ico` / `.r-txt` / `.chev` | `.sc-list` / `.sc-row` / `.sc-r-ico` / `.sc-r-txt` / `.sc-chev` |
| `.subhead` / `.sub-back` | `.sc-subhead` / `.sc-back` |
| `.sheet-demo` / `.sheet-bar` | `.sc-sheet` / `.sc-sheet-bar` |
| `.tabbar` / `.tab-ind` | `.sc-tabbar` / `.sc-tab-ind` |
| `.toppill` | `.sc-toppill` |
| `.input-demo` | `.sc-input` |
| `.stepper` / `.step-btn` / `.step-input` | `.sc-stepper` / `.sc-step-btn` / `.sc-step-input` |
