# Vela UI → 柔和卡片：逆向抽取与接入映射示例

> 这是 `scripts/extract-design.mjs` 的真实用例，演示如何把已有前端项目摸底成可对照的令牌清单，再按「只借结构与纪律、数值落回 `--ui-*`」接入柔和卡片。示例对象：[qqq80/vela-ui](https://github.com/qqq80/vela-ui)（MIT，同作者自产）。

## 复现命令

```bash
git clone https://github.com/qqq80/vela-ui.git /path/to/vela-ui
node scripts/extract-design.mjs /path/to/vela-ui --out DESIGN.extracted.md
node scripts/audit.mjs /path/to/vela-ui/registry/like-button/like-button.css
node scripts/suggest-contrast.mjs --fg "#C8F751" --bg "#FFFFFF"
```

`extract-design.mjs` 只读源码（不构建、不渲染、不联网），查不到的项写「未识别（unknown）」不编造；产出是摸底草稿，不是评审结论。

## 抽取事实（385 个源文件）

| 维度 | 结果 | 柔卡门禁视角 |
|---|---|---|
| 硬编码颜色 | 282 次，高频 `#C8F751` ×10、`#FFFFFF` ×9、`#B6E93F` ×8、`#000000` ×7 | 应收敛到 `--ui-*`；荧光绿不属于柔卡单一强调色体系 |
| CSS 变量 | 51 个，多为 `--v-*` / `--vm-*` / 组件私有变量 | 只借语义对应关系，不搬 `--v-*` 数值与命名空间 |
| 字号 | 集中在 10–16px（14px ×40、12px ×37、13px ×36、11px ×30、10.5px ×16） | 低于 12px 下限的档位按 `constraints.json › typography.minFontPx` 上收，仅底栏标签允许 11px |
| 圆角 | `--v-r-full` ×78、`--v-r-3` ×34、`--v-r-2` ×19 | 映射到柔卡四档 `--ui-radius-sm` 12 / `md` 16 / `lg` 28 / `full` 999 |
| 动效 | 减弱动态守卫里 `1ms` ×51；120 个文件含 `prefers-reduced-motion` | 时长数值落到 `--ui-dur-*` 五档，守卫风格与 `references/motion.md` 一致 |
| 断点 | 760 / 560 / 860 / 420 / 820 / 980px | 柔卡按 320 / 390 / 1280 三视口与六种组合验收，不照搬断点表 |

## 令牌与交互映射

| Vela UI 观察 | 柔和卡片落点 | 边界 |
|---|---|---|
| `like-button` 按压弹簧回弹、数值变化反馈 | `.sc-step-btn` 按压 `scale(.94)` + 内凹描边；数值变化触发 `0.20s spring` 轻弹（过冲 3% ≤ 6.5%） | 曲线与时长仍取 `--ui-ease-spring` / `--ui-dur-fast`，不复制 `--v-ease-*` |
| `slider-range` 指针移出取消、按压态顺序 | `initStepper` 长按连发：指针移出 44px 热区、取消或失焦即停，连发后松手不额外跳步 | 等待与间隔从 `--ui-dur-enter` / `fast` / `press` 派生，不裸写毫秒 |
| `digit-roll` / `like-button` 数值可见变化 | 步进器每次改动（含到边界无变化点击）给一次轻弹反馈，减弱动态下关闭 | 不做数字翻滚与粒子特效 |
| `pin-input` 键盘与输入约束、`slider-range` a11y 纪律 | `role="spinbutton"` + `aria-valuenow` 同步、禁用态去阴影补静态描边（不只降透明度）、`Home` / `End` / `PageUp` / `PageDown`、输入即时过滤非数字 | 不搬 `--v-*` 色板与深色霓虹背景 |
| 120 个文件的 `prefers-reduced-motion` 守卫 | 核心层与表现层统一减弱动态分级（见 `references/motion.md`） | 系统「移除动画」时直接切终态 |

## 接入核查顺序

1. `node scripts/extract-design.mjs <项目目录>` 摸底，确认颜色、字阶、圆角、动效的实际分布；
2. `node scripts/audit.mjs <目标文件...> [--strict]` 查写死颜色、<12px 字号、无减弱动态守卫、裸写毫秒等硬伤；
3. `node scripts/suggest-contrast.mjs --fg <前景> --bg <背景>` 求最小改动的合规色，再用 `node scripts/contrast.mjs` 复核；
4. 按 `references/tokens.md` 把数值映射回 `--ui-*`，只替换主色系五个键时走 `references/tokens.md › 官方主题色预设`；
5. 网页与安卓双端分别按 `references/checklists.md` 与 `references/android.md` 验收，最后跑 `node scripts/check-constraints.mjs` 与 `node scripts/check-a11y.mjs`。

更多上游取用与许可边界见 `references/upstream.md`。
