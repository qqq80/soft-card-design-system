# 第三方组件与许可告知

本仓库核心（`tokens.css`、`soft-card.css`、`DESIGN.md`、`references/` 除注明外）采用 [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE)。表现层（`expressive-tokens.css`、`expressive.css` 与相关文档）同属 MITNC，但 `expressive/vendor/` 下的现成组件按其上游许可分发，**不并入 MITNC**。

| 位置 | 项目 | 许可 | 用途 / 改动 |
|---|---|---|---|
| `expressive/vendor/dawnui/*.html`（22 个）与 `LICENSE.md` | [DawnUI](https://github.com/csuyincs-creator/dawnui)（commit `fd3a5a3`） | **PolyForm Noncommercial 1.0.0** | 原样收录：`glass-metrics`、`pop-up-card`、`free-fall`、`peel-reveal`、`success-rate`、`run-counters`、`viewfinder`、`dawn-signal`、`tape-picker`、`sling-send`、`spring-order`、`after-hours`、`acrylic-orbit`、`swatch-fan`、`wave-fader`、`prism-split`、`streak-flame`、`fade-to-dust`、`ink-tide`、`spotlight-hint`、`constellation-rating`、`vinyl-scrub`（保留 Required Notice 与完整许可文本） |
| `expressive/vendor/xiaxia/nav-label/` | [夏夏的 AI 灵感 · 动态效果库](https://github.com/xiaxia-motion/xiaxia-motion-library)（commit `a590b58`）第 37 期 `37-nav-label` | **MIT** | 取 `effect.js` 原实现 + README + LICENSE；嵌入壳 `nav-label.html` 仅按 README 示例调用 `effect.mount()` |
| `expressive/vendor/xiaxia/count-roll/` | 同上，第 38 期 `38-count-roll` | **MIT** | 取 `effect.js` 原实现 + README + LICENSE；嵌入壳 `count-roll.html` 仅调用 `effect.mount()` |
| `expressive/vendor/xiaxia/{26-switch-glass,27-progress-liquid,35-like-neon,38-count-flip}/` | 同上（commit `6f437f8`）第 26 / 27 / 35 / 38 期 | **MIT** | 整包原样收录 `effect.js`、`viewer.js`、`sound.js`、`settings.js`、`style.css`、`index.html`、README、LICENSE 与提示词；`xiaxia/<同名>.html` 是只保留画布的精简嵌入壳 |
| `expressive/vendor/xiaxia/nordic/*.html`（12 个）与 `LICENSE.txt` | 同上（commit `6f437f8`）第 40 期 `note-40` | **MIT** | 原样收录 12 个单文件组件，文件头自带完整 MIT 许可；未改动 |
| `expressive/vendor/uiverse/*.html`（14 个）与 `LICENSE.txt` | [uiverse-io/galaxy](https://github.com/uiverse-io/galaxy)（MIT） | **MIT** | 片段原样嵌入居中壳；壳只加背景、缩放与 `prefers-reduced-motion` 关闭动画，头部保留原作者与 `From Uiverse.io by …` 注释 |
| 弹簧参数（仅数值） | [Stringers](https://github.com/komako-workshop/stringers)（commit `b15986e`）`motion/elastic-quantity-stepper`、`motion/wallet-stack-card-peek` | **MIT** | 只取 response / damping 数值写入 `android/DSExpress.kt`，不收录源码与素材 |

## DawnUI 非商业边界

- `Required Notice: Copyright 2026 清晨方白晓 (Fang Baixiao in the morning)` 必须随副本保留。
- **仅限非商业用途**：个人学习、非商业演示、公益等；商业项目、企业内部商用交付、付费产品请勿使用 `expressive/vendor/dawnui/`，需先联系作者取得商业授权。
- 本仓库对 DawnUI 文件未做修改；如你修改或派生，仍受 PolyForm Noncommercial 约束，并需在副本中保留 `Required Notice` 与 `LICENSE.md`。
- 如要对外分发本仓库且不希望携带非商业目录，删除 `expressive/vendor/dawnui/` 即可，其余 MITNC 部分不受影响（`showcase.html` 中对应 iframe 需一并移除）。

## 夏夏动效库（MIT）

- MIT：可商用、可修改；再分发 `effect.js` 时保留对应目录的 `LICENSE.txt` 与版权行 `夏夏的AI灵感 · MIT`。
- 各组件自带的键盘、移出取消、`reducedMotion` 跟随系统与 `aria-live` 说明见各自 `README.md`；第 40 期北欧组件 12 件均自带 `prefers-reduced-motion`。
- 完整上游仓库含 40 期 444 组效果；本仓库只收 18 件：2 件底栏 / 滚字 + 4 件画布玻璃 / 霓虹 + 12 件北欧控件。

## Uiverse（MIT）

- 许可原文见 `expressive/vendor/uiverse/LICENSE.txt`（MIT，Copyright 2023 Uiverse.io）。片段作者已写在每个文件头 `From Uiverse.io by …` 与 `expressive/vendor/uiverse/README.md`。
- 14 个片段是纯 CSS 外观（hover / checked / focus），不含 JS 状态机；再分发时保留许可文件与作者注释。
- 外壳统一加 `@media (prefers-reduced-motion: reduce)` 关闭动画/过渡；三个 loader 的循环动画只在加载态使用。

## Stringers

- MIT：`DSExpress.kt` 只标注参考数值与出处，未复制 SwiftUI / Expo 源码；商用与修改均允许。

## 维护

新增上游组件时更新本文件、`expressive/vendor/README.md` 与 `expressive/vendor/<项目>/` 下的许可文件，并运行 `node scripts/check-expressive.mjs`。上游更新频繁，路径与数量以对应 commit / 索引为准。
