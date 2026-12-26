# 代码审计

给「只看代码、不跑页面」的审计用。先跑脚本拿机器结果，再按本文复核；脚本是启发式，结论要人工确认。

```bash
node scripts/audit.mjs src/app.css src/index.html          # 默认：有 P0 才退出 1
node scripts/audit.mjs src/app.css --strict                # P1 也失败，适合 CI
```

## 审计项

| # | 级别 | 找什么 | 怎么找（正则 / 方法） | 改成什么 |
|---|---|---|---|---|
| 1 | P0 | 写死颜色 | `#[0-9a-fA-F]{3,8}\b`、`rgba?\(`、`hsla?\(`（排除令牌定义行与 `url(#…)` / `href="#…"`） | `var(--ui-*)`；阴影用 `color-mix(in srgb, var(--ui-ink) 12%, transparent)` |
| 2 | P0 | 字号过小 | `font-size:\s*([\d.]+)px` 且 < 12 | 回到 12px 字阶；仅底栏标签允许 11px |
| 3 | P0 | 无减弱动态 | 有 `animation:` / `transition:` 且无 `prefers-reduced-motion` | 补 `references/motion.md › 减弱动态` 的媒体查询 |
| 4 | P1 | 未处理焦点 | `outline:\s*(none\|0)` 且无 `:focus-visible` | 加 `:focus-visible { outline: 2px solid var(--ui-focus); outline-offset: 2px; }` |
| 5 | P1 | 循环装饰动画 | `infinite`（排除 loading / spinner / skeleton / shimmer） | 删除；加载态保留并受减弱动态控制 |
| 6 | P1 | 玻璃模糊滥用 | `backdrop-filter` 出现在卡片 / 内容 / 列表 / 行 | 玻璃只留底栏、顶栏胶囊、弹层遮罩 |
| 7 | P1 | 底栏被收缩 / 隐藏 | 搜 `tabbar`、`tabBar`、`tab-bar` 附近出现 `height`、`transform`、`display:none`、`opacity` 的滚动处理 | 底栏常驻，滚动只控制顶栏页名胶囊（> 120px 显示） |
| 8 | P1 | 卡片描边 / 重投影 | `.card` / `.sc-card` 样式块内出现 `border` 或 `box-shadow` 非 `--ui-shadow-card` | 去描边；阴影改 `var(--ui-shadow-card)` |
| 9 | P1 | 小热区 | 可点元素 `height` / `width` < 40 且无 `min-height` / padding 补偿（图标按钮、标签） | 热区 ≥ 44×44，视觉尺寸可不变 |
| 10 | P1 | 用颜色单独表意 | 类名如 `error`、`success`、`active` 只改 `color` / `background` | 同时改字重、文案、图标、`aria-*` 或数值 |
| 11 | P1 | 白色叠白 / 主色写正文 | `color` 取 `--ui-primary` 或 `--ui-on-primary` 放在 `--ui-surface` / `--ui-bg` 上 | 文字用 `--ui-primary-strong`；`primary` 只做图形 |
| 12 | P2 | 覆盖深色组件样式 | `[data-theme="dark"] .某组件`、`.dark .card` | 只覆盖令牌，不重写组件 |
| 13 | P2 | 弹层缺键盘关闭 | 弹层脚本无 `Escape` / `keydown` 监听 | 补 Esc，并在打开 / 关闭时移入 / 还原焦点 |
| 14 | P2 | 整页重放入场 | 切页 / 切 tab 时重新添加卡片入场类或重播 `animation` | 入场只首次播一次；切换只做 0.30s 位移淡入 |

## 对比度复核

对源码里的文字 / 底色组合，取最近的背景令牌并算：

```bash
node scripts/contrast.mjs --fg "#67736C" --bg "#F2F5F3"
# #67736C on #F2F5F3 = 4.51:1（下限 4.5:1） PASS
```

- 半透明文字先与背景合成再加权；渐变底取最不利位置的颜色。
- 不要用目测代替计算；规范没有覆盖的新配色，算出比值写进意见，并建议把配对补进脚本。

## 输出格式

按 `references/review.md` 的模板输出。每条：位置（文件:行）、现象、证据（条款 / 计算）、修复（改法 + 改后的值）。脚本命中但上下文合法的（例如底栏 11px、悬浮层 `backdrop-filter`、弹簧曲线 `infinite` 之外的单次动画）标为「已确认，非问题」，不要机械复述。

## 误报说明

- `audit.mjs` 按行判断，不认识上下文：底栏 11px、悬浮层 `backdrop-filter` 会被提示为 P1，需人工确认。
- 用 CSS 变量定义颜色的地方（`--x: #fff`）不会被当写死颜色——如果这是项目自己的令牌层，属于合规；若在组件里随手定义，建议并入 `tokens.css`。
- SVG 内的 `fill="#..."` 会被当写死颜色，改用 `currentColor` 或 `var(--ui-*)`。
