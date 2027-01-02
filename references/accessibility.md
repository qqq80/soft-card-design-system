# 深色 · 大字 · 无障碍

同一套结构只换令牌。任何组件都必须在「浅色 / 深色 × 标准字 / 大字 × 320px 窄屏」六种组合下不溢出、可读、可点。

## 深色模式

- 切换方式：`html[data-theme="dark"]` 或容器 `[data-theme="dark"]`，只覆盖令牌，不重写组件样式。
- 表面是带色相的墨色，不是纯黑：页面 `#0F1210`，卡片 `#1A1E1C`，仅亮一档；层级靠阴影与底色差，不靠描边。
- 主色提亮（默认 `#8CBCDF`），`on-primary` 改为深墨 `#0A1420`，保证主色底上的文字对比 ≥ 4.5:1。
- 柔底变暗（`#1C2C3A`），保持低饱和；警示浅底 `#4C312C` + `alert-ink #E89A86`。
- 玻璃胶囊在深色下补 `1px` 内亮边（`--ui-glass-shadow` 已内置），否则边缘会糊在背景里。
- 阴影在深色下加深（`0.22–0.50` 透明度），避免卡片浮不起来。
- 不做纯黑 `#000` 背景与纯白 `#FFF` 正文字面；图片 / 插画提供深色变体或降低亮度。

## 大字模式

- 在 `html[data-bigfont]` 下把 8 个 `--ui-fs-*` 放大 ~15%：标题 38 → 40、二级页 23 → 26、小节 17 → 19、正文 15 → 17、说明 13 → 15、角标 12 → 13.5、底栏 11 → 12。
- 只放大文字：不改圆角、间距、图标、底栏高度。
- 溢出的处理顺序：允许换行 → 缩小一档（如大数字 64 → 48）→ 单行省略（仅限副文案）。不允许横向滚动。
- 文本容器必须能收缩：flex 子项加 `min-width: 0`；长英文 / 数字用 `overflow-wrap: anywhere` 或省略。
- 不锁死 `user-scalable=no`；页面缩放 200% 时内容仍可用（WCAG 1.4.4）。
- 行高用倍数（1.5 / 1.6 / 1.7），不用固定 px，跟随字号放大。

## 对比度

- 文字（< 18.66px 粗体或 < 24px 常规）与底 ≥ **4.5:1**；大字、图形、图标、焦点环 ≥ **3:1**。
- 颜色对都已列在 `references/tokens.md`，并由 `scripts/contrast.mjs` 校验（浅 / 深各 27 对）。
- 不要用 `primary` 写正文；不要用 `ink-3` 写长段落（它只用于辅助信息且已过 4.5）。
- 不使用透明度低于 60% 的文字色；半透明只用于遮罩与装饰。

## 触控与焦点

- 所有可点元素热区 ≥ 44×44（`--ui-tap-min`）；视觉小件（图标按钮、标签）用 padding 或伪元素扩大热区。
- 相邻可点目标之间 ≥ 8px。
- 键盘可到达每个交互元素，顺序与视觉一致；原生 `button` / `a` 优先，自定义控件补 `role`、`tabindex`、`aria-*` 与 Enter / 空格处理。步进器支持 `↑` / `↓` ±步长、`PageUp` / `PageDown` ±10 步长、`Home` / `End` 直达上下限，`Enter` 提交；按住连发时指针移出、失焦或到限即停。
- `:focus-visible` 用 `2px solid var(--ui-focus)`、`outline-offset: 2px`；不用 `outline: none` 除非有等效替代。
- 弹层 / 弹窗：打开时焦点移入，`Esc` 关闭，关闭后焦点回到触发按钮；背景不可聚焦（`inert` 或 `aria-hidden`）。
- 底栏页签 `aria-current="page"`；开关 `role="switch"` + `aria-checked`；分段 `role="tablist"` + `aria-selected`；步进器容器 `role="group"` + `aria-label`，输入 `role="spinbutton"` + `aria-valuemin` / `aria-valuemax` / `aria-valuenow`（随值同步）与 `inputmode="numeric"`，加减按钮各有 `aria-label`、图标 `aria-hidden="true"`；禁用态不只靠透明度，还需去掉浮起阴影并补静态描边区分可点与不可点。

## 语义与状态

- 图标按钮必须有 `aria-label`（如「返回」「关闭」「删除」）；装饰图标 `aria-hidden="true"`。
- 状态不只靠颜色：色阶同时给数字或文字；选中项同时改字重与底色；异常除暖色外有说明文字。
- 表单输入有可见标签或 `aria-label`，不只是占位符；错误提示与输入框通过 `aria-describedby` 关联。
- 标题层级连续（一个 `h1`，其后 `h2` → `h3`），不为了字号跳级；用 CSS 控制视觉大小。
- 视觉令牌与层级对齐不等于控件可用：禁止 `<div onclick>` / 无 `href` 的伪链接，弹层须 `role="dialog"` + `aria-modal="true"` + `aria-labelledby`（或 `aria-label`），隐藏视图用 `hidden` 退出语义树与焦点顺序（不得只加 `aria-hidden="true"`）；交付前跑 `node scripts/check-semantics.mjs <页面.html>`（5 项 P0 + 3 项 P1）并结合读屏复核，见 `DESIGN.md › 两级收纳与语义骨架` B6。

## 减弱动态与系统偏好

- 实现 `prefers-reduced-motion: reduce`（见 `references/motion.md`）。
- 尊重系统字体放大（iOS 动态字体 / Android 字体缩放）：用 rem 或 `--ui-fs-*`，不要把文字放进固定高度容器。
- 支持 `prefers-color-scheme` 时默认跟随系统，用户显式切换后才覆盖。

## 上线前必查

- [ ] 六种组合无横向滚动、无文字裁切、无底栏遮挡
- [ ] 键盘 Tab 走完一屏所有控件，焦点环可见
- [ ] 每个图标按钮有可访问名
- [ ] 浅 / 深主题下所有文字配对通过 `scripts/contrast.mjs`
- [ ] 开启减弱动态后无位移与回弹动画
