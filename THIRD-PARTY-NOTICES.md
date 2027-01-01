# 第三方组件与许可告知

本仓库核心（`tokens.css`、`soft-card.css`、`DESIGN.md`、`references/` 除注明外）采用 [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE)。表现层（`expressive-tokens.css`、`expressive.css` 与相关文档）同属 MITNC，但 `expressive/vendor/` 下的现成组件按其上游许可分发，**不并入 MITNC**。

| 位置 | 项目 | 许可 | 用途 / 改动 |
|---|---|---|---|
| `expressive/vendor/dawnui/*.html`（8 个）与 `LICENSE.md` | [DawnUI](https://github.com/csuyincs-creator/dawnui)（commit `fd3a5a3`） | **PolyForm Noncommercial 1.0.0** | 原样收录：`glass-metrics`、`pop-up-card`、`free-fall`、`peel-reveal`、`success-rate`、`run-counters`、`viewfinder`、`dawn-signal`（保留 Required Notice 与完整许可文本） |
| `expressive/vendor/xiaxia/nav-label/` | [夏夏的 AI 灵感 · 动态效果库](https://github.com/xiaxia-motion/xiaxia-motion-library)（commit `a590b58`）第 37 期 `37-nav-label` | **MIT** | 取 `effect.js` 原实现 + README + LICENSE；嵌入壳 `nav-label.html` 仅按 README 示例调用 `effect.mount()` |
| `expressive/vendor/xiaxia/count-roll/` | 同上，第 38 期 `38-count-roll` | **MIT** | 取 `effect.js` 原实现 + README + LICENSE；嵌入壳 `count-roll.html` 仅调用 `effect.mount()` |
| 弹簧参数（仅数值） | [Stringers](https://github.com/komako-workshop/stringers)（commit `b15986e`）`motion/elastic-quantity-stepper`、`motion/wallet-stack-card-peek` | **MIT** | 只取 response / damping 数值写入 `android/DSExpress.kt`，不收录源码与素材 |
| 组件结构、交互状态顺序与门禁纪律（仅思路） | [Vela UI](https://github.com/qqq80/vela-ui)（v0.5.2，同作者自产上游） | **MIT** | 只借 `theme-toggle` / `toast-stack` 的结构与状态顺序、`check-presets` 的门禁思路、JS 计时跟令牌与 WebView rAF 时钟坑；按核心 `--ui-*` 令牌重写为 `.sc-theme-toggle` / `.sc-toast-stack`，未复制其源码、色板或 `--v-*` 令牌 |

## DawnUI 非商业边界

- `Required Notice: Copyright 2026 清晨方白晓 (Fang Baixiao in the morning)` 必须随副本保留。
- **仅限非商业用途**：个人学习、非商业演示、公益等；商业项目、企业内部商用交付、付费产品请勿使用 `expressive/vendor/dawnui/`，需先联系作者取得商业授权。
- 本仓库对 DawnUI 文件未做修改；如你修改或派生，仍受 PolyForm Noncommercial 约束，并需在副本中保留 `Required Notice` 与 `LICENSE.md`。
- 如要对外分发本仓库且不希望携带非商业目录，删除 `expressive/vendor/dawnui/` 即可，其余 MITNC 部分不受影响（`showcase.html` 中对应 iframe 需一并移除）。

## 夏夏动效库

- MIT：可商用、可修改；再分发 `effect.js` 时保留对应目录的 `LICENSE.txt` 与版权行 `夏夏的AI灵感 · MIT`。
- 各组件自带的键盘、移出取消、`reducedMotion` 跟随系统与 `aria-live` 说明见各自 `README.md`。

## Stringers

- MIT：`DSExpress.kt` 只标注参考数值与出处，未复制 SwiftUI / Expo 源码；商用与修改均允许。

## Vela UI

- MIT：可商用、可修改；本仓库未复制其组件源码。`.sc-theme-toggle` 与 `.sc-toast-stack` 为按本规范令牌与视觉语言独立重写的实现，仅参考其组件结构、交互状态顺序与无障碍语义。

## 维护

新增上游组件时更新本文件、`expressive/vendor/README.md` 与 `expressive/vendor/<项目>/` 下的许可文件，并运行 `node scripts/check-expressive.mjs`。上游更新频繁，路径与数量以对应 commit / 索引为准。
