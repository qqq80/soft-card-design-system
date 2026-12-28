# 表现层 · 上游现成组件（Vendor）

本目录只收录表现层（Expressive Tier）**直接使用的现成组件实现**，核心克制层 (`soft-card.css` / `tokens.css`) 不依赖本目录。资产不复制进核心样式；需要新动效时优先从上游现成库里取，不手搓。

## 收录清单与许可

| 目录 / 文件 | 来源 | 许可 | 用途 |
|---|---|---|---|
| `dawnui/*.html` | [DawnUI](https://github.com/csuyincs-creator/dawnui)（commit `fd3a5a3`） | **PolyForm Noncommercial 1.0.0** | 网页成品微交互（hands 交互类，选用 22 个：`glass-metrics`、`pop-up-card`、`free-fall`、`peel-reveal`、`success-rate`、`run-counters`、`viewfinder`、`dawn-signal`、`tape-picker`、`sling-send`、`spring-order`、`after-hours`、`acrylic-orbit`、`swatch-fan`、`wave-fader`、`prism-split`、`streak-flame`、`fade-to-dust`、`ink-tide`、`spotlight-hint`、`constellation-rating`、`vinyl-scrub`） |
| `dawnui/LICENSE.md` | 同上 | 同上 | 完整许可原文 |
| `xiaxia/nav-label/` | [夏夏的 AI 灵感 · 动态效果库](https://github.com/xiaxia-motion/xiaxia-motion-library)（commit `a590b58`）第 37 期 `37-nav-label` | **MIT** | 伸缩标签底栏（现成 Canvas 组件 + `effect.js`） |
| `xiaxia/count-roll/` | 同上，第 38 期 `38-count-roll` | **MIT** | 回弹滚字计数器（现成 Canvas 组件 + `effect.js`） |
| `xiaxia/nav-label.html`、`xiaxia/count-roll.html` | 本仓库按上游 README 的 `effect.mount()` 接入示例写的嵌入壳 | MITNC | 仅负责把上游组件嵌进 iframe 展台，不含动效逻辑 |

## DawnUI · 非商业许可隔离

- `dawnui/` 下的文件保持上游原样（含文件头的 `Required Notice: Copyright 2026 清晨方白晓 (Fang Baixiao in the morning)` 与完整 PolyForm 文本），**不纳入本仓库 MIT + MITNC 许可**。
- **仅限非商业用途**（个人学习、非商业演示、公益等）。任何商业项目、商业产品、企业内部商用交付请**不要使用 `vendor/dawnui/`**，需先向作者取得商业授权。
- 需要复制、修改或分发时，必须保留 `Required Notice` 行与 `LICENSE.md`；详细条款见 `dawnui/LICENSE.md`。
- 商业项目可继续使用本仓库 MITNC 的 `expressive-tokens.css` / `expressive.css` 舞台与规则，以及 MIT 的 `xiaxia/` 组件。

## 夏夏动效库 · MIT

- `xiaxia/` 下每个组件自带 `LICENSE.txt` 与 `README.md`，再分发时保留 `LICENSE.txt`。
- 组件读取系统 `prefers-reduced-motion`（`reducedMotion` 默认跟随系统），键盘、指针移出取消与 `aria-live` 说明见各自 README。
- 上游每期会更新；升级时从对应 ZIP 重新取 `effect.js` 覆盖，不修改 canvas 绘制逻辑，只改嵌入壳参数。

## 选用原则（表现层 · 强动效 / 物理向）

- 优先选 **hand / tap 交互类**，尤其是带**惯性、吸附、蓄力、磁吸、碰撞、回弹**的物理过程（有操作、有回应、松手可逆或可取消）；视觉组件自 v4.2 起放开，霓虹、光谱、玻璃、颗粒与液态都可收录，仍不选纯装饰待机。
- 每个组件只做一件事，同屏不超过 3 个主动动效组件；演示/汇报页可到 4 个。
- 物理过程由组件自己的弹簧 / 惯性参数驱动（`response` 0.25–0.6s、`damping ratio` 0.35–0.85），允许单次明显过冲（≤25%）与打断续接；不套 CSS 五档时长。
- 所有组件必须能停：用 `prefers-reduced-motion` 或组件自带参数；嵌入壳不得自行加入常驻循环动画。新收录的物理组件 `tape-picker` / `sling-send` / `spring-order` / `after-hours` 与视觉组件 `acrylic-orbit` / `swatch-fan` / `wave-fader` / `fade-to-dust` / `ink-tide` / `spotlight-hint` / `constellation-rating` 均内置 reduced-motion；早期 4 个（`pop-up-card` / `peel-reveal` / `run-counters` / `success-rate`）与 3 个视觉组件（`prism-split` / `streak-flame` / `vinyl-scrub`）未内置，用于对动效敏感的页面时替换为已覆盖组件。
- 新增组件必须记入本文件 + `THIRD-PARTY-NOTICES.md`，并跑 `node scripts/check-expressive.mjs`。
