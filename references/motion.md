# 动效规范

动效只解释因果：从哪里来、去了哪里、什么被选中。没有解释作用的动效不做。全部动效必须能被 `prefers-reduced-motion: reduce` 一键关闭。

## 五条曲线

曲线与时长已令牌化：曲线为 `--ui-ease-*`、时长为 `--ui-dur-*`（见 `references/tokens.md › 动效与层级`）。组件与页面统一引用令牌，不重复写 `cubic-bezier(...)`；安卓 Compose 端对应 `android/DSTheme.kt` 的 `DSMotion`。

| 名称 | 曲线 | 用途 |
|---|---|---|
| 标准缓出 standard | `cubic-bezier(.2,.8,.2,1)` | 默认：位移、淡入淡出、内容切换、页切换、卡片入场 |
| 弹性 spring | `cubic-bezier(.34,1.56,.64,1)` | 按压松手回弹、开关圆点、图标弹跳、折叠箭头 |
| 减速缓出 decelerate | `cubic-bezier(.22,1,.36,1)` | 整页级滑入（二级页），尾巴更长更稳 |
| 指示器 indicator | `cubic-bezier(.3,1.25,.45,1)` | 底栏胶囊在页签间位移与宽度变化 |
| 轻弹 pop | `cubic-bezier(.22,1.18,.34,1)` | 底部弹层、顶部浮现胶囊 |

## 场景与时长

| 场景 | 时长 | 曲线 | 说明 |
|---|---|---|---|
| 按压反馈 | `0.10s` | standard | 按钮 / 标签 / 卡片缩放到 0.95，行 0.985 |
| 松手回弹 | `0.42s` | spring | 弹性过冲回到 1 |
| 底栏指示器 | `0.42s` | indicator | 位置与宽度同时过渡 |
| 页切换 | `0.32s` | standard | 按页签顺序前后移动 24px + 淡入淡出 |
| 卡片入场 | `0.50s` | standard | 上移 16px + 轻缩放 0.992，子项按 45ms 错峰 |
| 内容切换 | `0.30s` | standard | 分段 / 标签切换上移 8px 淡入 |
| 二级页滑入 | `0.38s` | decelerate | 整页右侧滑入；内容再上移 12px 淡入 |
| 底部弹层 | `0.46s` | pop | 上滑；遮罩 0.3s 淡入 |
| 折叠展开 | `0.30s` | standard | 内容上移 6px 淡入；箭头旋转 0.36s spring |
| 图标选中 | `0.50s` | spring | 0.82 → 1.1 → 1，单次 |

## 实现约束

1. **只动 `transform` 与 `opacity`**，不动 `width`、`height`、`top`、`left`（底栏指示器用 `left/width` 是位移特例，可改用 `transform: translateX` + 固定宽，性能更好）。
2. **入场只播一次**：切页不重播卡片入场（只首次加载 / 首次显示时播）。切换标签用内容淡入代替整块重绘。
3. **错峰 ≤ 5 项、间隔 45ms**：超过 5 项的列表不逐项动，整体淡入。
4. **离屏暂停**：非当前页或隐藏容器内的动画 `animation-play-state: paused` 且不可交互；隐藏页（`display:none` / `visibility:hidden`）不触发动画。
5. **不做无限循环动画**（加载指示除外）。装饰性呼吸、漂浮、发光循环会耗电并分散注意。
6. **玻璃模糊克制**：`backdrop-filter` 只用于底栏、顶栏胶囊、弹层遮罩等悬浮层；卡片与内容不常驻 `blur`。
7. **弹层 / 二级页可中断**：动画进行中再点返回立即反向，不排队。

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
- 在 `soft-card.css` 中已对 `.sc` 作用域内置上述规则。

## 禁止

- 用弹跳 / 抖动 / 闪烁强调错误或提醒。
- 用动效制造紧迫感（倒数动画、脉冲红点）。
- 同一个动作叠加两种以上效果（例如同时旋转 + 位移 + 缩放）。
- 页面切换时「整页像刷新一样」重播全部入场动画。
