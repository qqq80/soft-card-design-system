# 上游取用（不造轮子）

先查现成的，再考虑自己写。需要新视觉风格、新动效手感、新交互流程或专项设计 Skill 时，先按本文去现成上游取，再按本系统的令牌、平台与反 AI 味底线落地：

- **[Stringers](https://github.com/komako-workshop/stringers)**（MIT）：偏移动端原生与风格 / 流程 / 设计 Skill；
- **[夏夏的 AI 灵感动效库](https://github.com/xiaxia-motion/xiaxia-motion-library)**（MIT）：**纯网页**（Canvas / SVG / React / WebGL）交互动效，与网页 + 安卓 WebView 形态直接匹配，不需要平台移植。
- **[DawnUI](https://github.com/csuyincs-creator/dawnui)**（**PolyForm Noncommercial 1.0.0，非商业**）：纯 HTML / CSS / JS 的网页成品微交互库（387 个组件、单文件导出、Agent 检索），**仅作非商业项目与交互思路参考；商业项目不得复制其代码或派生**。
- **[Vela UI](https://github.com/qqq80/vela-ui)**（**MIT，可商用，同作者自产上游**）：框架无关、令牌驱动的源码可拷动效组件库（47 组件 + 6 场景区块，纯 CSS + 零依赖 JS 核心，React / Vue 3 / Svelte 5 薄封装，兼容 shadcn registry 协议），并附带完整的门禁脚本（组件元数据 / 令牌合规 / 降级守卫 / 体积预算 / 预设对比度 / 区块隔离 / 跨框架交互 / 视觉回归）。**核心层只借组件结构、交互状态顺序与工程纪律，不搬 `--v-*` 令牌与电光青柠色板**；已按核心令牌重写的组件为 `.sc-theme-toggle` 与 `.sc-toast-stack`；v4.5 步进器的按压态、数值轻弹、禁用态非透明度表达与指针移出取消，参考其 `like-button` / `slider-range` / `pin-input` 的交互状态顺序与 a11y 纪律，数值与曲线仍落回 `--ui-*`；`scripts/extract-design.mjs` 对该仓库的 385 文件逆向抽取实测与令牌映射见 `references/vela-ui-mapping.md`。

**轻量原则**：核心层不 vendor 上游资产，本文只保留入口、映射与边界；核心需要时现取现用，取回后换成 `--ui-*` 令牌与 `soft-card.css` 类，不整段搬运源码与素材。**v4.0 表现层唯一例外**：`expressive/vendor/` 原样收录白名单现成组件（DawnUI 8 个，隔离且仅非商业；夏夏 2 个 MIT），只在 `<html data-surface="expressive">` 下使用，核心 `tokens.css` / `soft-card.css` 不依赖该目录，收录清单与许可见 `expressive/vendor/README.md`、`THIRD-PARTY-NOTICES.md`。

## 何时查上游

- 本仓库 `tokens.css`、`soft-card.css`、`references/` 已有现成的 → 直接用本仓库的，不查上游。
- 本仓库没有、需要新方向（新风格、新动效、新流程、新设计 Skill）→ 先查上面四个上游：移动端原生 / 风格 / 流程 / 设计 Skill 查 Stringers，网页动效与交互细节查夏夏动效库，网页成品微交互查 DawnUI，可商用网页组件结构与工程门禁查 Vela UI；不重新发明。
- 上游只作「参数 / 结构 / 检查项」来源：取回必须落在本系统的数值与红线内，不改变默认的柔和卡片体系（除非用户明确要求换风格）。

## 取用映射表

| 需要什么 | 去哪里取（现成） | 落到本项目的约束 |
|---|---|---|
| 新视觉风格、配色、字体气质 | Stringers 300+ 品牌风格卡：仓库 `design-md/<brand>/DESIGN.md`；iOS 风格库：`https://stringers.io/styles/`（索引 `styles/index.tsv`，卡片 `cards/<slug>.md`，参考图 `refs/<slug>.jpg`） | 只取色板关系、字阶对比、密度与材质思路；换成 `tokens.css` 的 5 个主色令牌与 8 档字阶，圆角仍四档（12 / 16 / 28 / 999）；不整套换皮，除非用户明确要换风格并确认回写规范 |
| 移动端原生动效、弹簧参数 | Stringers `https://stringers.io/motion/`：索引 `motion/index.tsv`（13 类 100 个 60fps 动效），单文件源码 `motion/code/swiftui/<slug>.swift`、`motion/code/expo/<slug>.tsx` | 只抽弹簧参数、节奏、手势与状态顺序；映射到本系统 3 条曲线、5 档时长（100–500ms），过冲只留 `spring` 且 ≤6.5%；只做 `transform` / `opacity`；不引入 Skia / Reanimated 依赖，不搬 SwiftUI / Expo 壳 |
| **网页动效、底栏 / 下拉刷新 / 滑块 / 加载等交互手感** | **夏夏动效库**：GitHub `xiaxia-motion/xiaxia-motion-library` 的 `catalog.json`（38 期、362 组独立动效、265 组真实交互）、`notes/note-NN.md`（如 `note-37.md` 底部导航 10 款、`note-36.md` 下拉刷新、`note-33.md` 滑块、`note-30.md` 加载）、`source/<id>.js` 与 `zips/<id>.zip`；在线展馆 `https://xiaxia-motion.github.io/xiaxia-motion-library/`（按关键词试玩、复制中文提示词）；官网 `https://xiaxialab.com/`（4,818 件组件 + 323 条图解词条，完整版入口需联系作者） | 只借**状态顺序、手势与落点节奏、交互可用性做法、中文提示词写法**；不搬 Canvas 逐帧绘制与 ZIP 源码；数值映射到 3 条曲线、5 档时长、过冲 ≤6.5%，只用 `transform` / `opacity` 由 CSS 重写；霓虹 / 浮光 / 拟物粒子等炫技效果不用（违反反 AI 味底线） |
| **网页成品组件微交互（按钮 / 开关 / 滑块 / 输入 / 菜单 / 列表 / 加载 / 状态 / 文字）** | **DawnUI**：官网 `https://dawnui.csuyincs.dpdns.org/components/`（387 个组件、11 个合集，313 可上手 / 74 自动播放，详情页「复制完整文件」导出单文件 HTML）；仓库 `registry/` 目录索引，以及上游 `skills/dawnui/` 下的 `SKILL.md` 与 `dawnui.mjs`（搜索 / 导出）；远程只读 MCP `https://mcp.csuyincs.dpdns.org/mcp`（`list_collections` / `search_components` / `get_component` / `read_component_source`） | **非商业许可（PolyForm Noncommercial 1.0.0）**：核心层只借交互思路、状态顺序与可用性细节，映射到本系统令牌与 3 曲线 5 时长；**核心与 MITNC 目录不得复制其代码、图片或模拟数据，商业项目禁用其源码与派生**；表现层唯一例外是 `expressive/vendor/dawnui/` 隔离收录的 8 个组件（仅非商业，保留 `Required Notice` 与 `LICENSE.md`，商业交付须删除该目录或取得授权）；不在本仓库安装其 npm 包或 MCP |
| **可商用网页组件结构与工程门禁（主题切换、通知堆叠、预设、体积、视觉回归）** | **Vela UI**：`https://qqq80.github.io/vela-ui/r/index.json` 与 `r/<slug>.json`（内嵌 CSS / JS / 三框架封装）、`skills/vela-ui/SKILL.md`、`scripts/check*.mjs`（`check` 9 道门禁、`check-presets`、`check-blocks`、`framework-check`、`visual`）、`packages/tokens/tokens.json` | 只借**结构、状态顺序与门禁思路**：`theme-toggle` 的 `role="switch"` + 日月图标旋转、`toast-stack` 的进入/堆叠后退/退出与 `aria-live` 已按核心令牌重写为 `.sc-theme-toggle` / `.sc-toast-stack`；JS 计时跟令牌与 WebView rAF 时钟坑已补进 `references/android.md` / `motion.md`；预设协议与门禁见 `references/tokens.md` 与 `scripts/check-presets.mjs`。不搬 `--v-*` 令牌、电光青柠色板、暗底默认、霓虹 / 光环 / WebGL 场景动效与线性计时条 |
| 交互可用性细节（拖拽取消、键盘、减弱动态、焦点播报） | 夏夏动效库单个 ZIP 内 `README.md` 与 `提示词.txt`：以 `37-nav-label.zip` 为例，含 `onChange` / `onReselect` / `player.select()`、指针移出取消、方向键与数字键、`reducedMotion`、`aria-live` | 抽成检查项补进 `references/checklists.md › 上线前检查清单`；落回 `.sc-*` 组件仍遵守 `references/components.md` 与 `references/accessibility.md`，不复制示例脚本 |
| 交互流程、引导、弹层、付费墙 | Stringers `https://stringers.io/flows/`：索引 `flows/index.tsv`、卡片 `flows/cards/<slug>.md`、截图 `https://stringers.io/flows/img/<slug>/NN.jpg`（160 组真机流程，含营收与 `backlash_pct`） | 只取步骤结构、信息层级与节奏；不抄品牌与文案；不造假倒计时 / 假社会证明；付费相关保留清晰价格、周期、恢复购买与条款；`backlash_pct` 高的当反面教材 |
| 去 AI 味与工艺底线 | Stringers 仓库 `skills/stringers/` 下的 `craft-floor.md` | 已按网页 + 安卓改写入 `references/checklists.md › 反 AI 味底线`；新增检查项先查上游，再补本仓库 |
| 动效 60fps 与栈注意事项 | Stringers 仓库 `skills/stringers/` 下的 `motion.md`、`mobile-stacks.md` | 合成层与减弱动态纪律已纳入 `references/motion.md › 实现约束`；安卓 / 网页以本仓库 `references/android.md`、`references/platforms.md` 为准，不套 iOS 的 Liquid Glass / SwiftUI 习惯 |
| 开源设计 Skill（网页 / 视频 / 图表 / 演示等） | Stringers `https://stringers.io/skills/`（780+ 已测开源设计 Skill，数据包 `https://stringers.io/skills/data/skills-cards.tar.gz`） | 只在确需专项 Skill 时按上游 `skills/stringers/` 下的 `design-skills.md` 的方法筛选；选完按本系统令牌落地，不直接装进本仓库 |
| 提审预检（iOS / App Store） | Stringers 仓库 `skills/stringers/scripts/stringer-preflight`（只读 Python 扫描） | 只针对 iOS 提审；本仓库覆盖网页 + 安卓，当前不跑。做 iOS 时按上游 `skills/stringers/` 下的 `preflight.md` 使用 |
| 市场、定价、ASO、推广视频 | Stringers 仓库 `skills/stringers/` 下的 `research.md`、`market.md`、`aso.md`、`ads.md` | 超出本规范范围；需要时按上游 `skills/stringers/SKILL.md` 的路由单独取，不并入本系统 |

索引都可零登录下载（不需要 API Key）：

```bash
curl -fsS https://stringers.io/styles/index.tsv -o /tmp/stringers-styles.tsv
curl -fsS https://stringers.io/motion/index.tsv -o /tmp/stringers-motion.tsv
curl -fsS https://stringers.io/flows/index.tsv  -o /tmp/stringers-flows.tsv
curl -fsS https://raw.githubusercontent.com/xiaxia-motion/xiaxia-motion-library/main/catalog.json -o /tmp/xiaxia-catalog.json
```

上游数量与路径会更新，具体以索引与仓库为准；需要整份技能时按上游 README 安装（`npx skills add komako-workshop/stringers` 或 `git clone`），本仓库不复制。夏夏动效库按单个 ZIP 现取（解压双击 `index.html` 试玩），不整库下载。

## 取用流程

1. **查本仓库**：先看 `soft-card.css` 与 `references/` 是否已有；确无再取上游，不重复造轮子。
2. **挑 1–3 个候选**：用 Stringers 的索引 TSV、夏夏的 `catalog.json`、DawnUI 的组件页 / 只读 MCP 或 Vela UI 的 `r/index.json` 按类别 / 手势 / 主题筛选，看 1–2 个参考图或源码，不做大范围搬运。
3. **只取参数与结构**：记下来源（项目、路径、许可）与提炼出的参数 / 步骤 / 检查项；不复制源码、图片、风格卡、ZIP 或提示词原文进本仓库。
4. **映射并校验**：换成 `--ui-*` 令牌、3 条曲线、5 档时长、四档圆角、反 AI 味底线与平台差异（`references/platforms.md`）；改完跑 `node scripts/contrast.mjs`、`node scripts/check-css.mjs`、`node scripts/audit.mjs <页面>` 与六种组合验收。

## 取用边界

- **核心层不 vendor**：Stringers 的 `design-md/` 风格卡、动效源码、流程卡、截图、ASO 渲染器、设计 Skill 数据包，夏夏动效库的 `source/` 源码、`zips/` 离线包、`notes/` 全文与 `提示词.txt`，以及 DawnUI 的 `registry/` 源码与演示素材，都不进核心与 MITNC 目录。**表现层例外**：仅 `expressive/vendor/` 的白名单资产（DawnUI 8 个单文件 HTML、夏夏 2 个 `effect.js` + 嵌入壳）入库，各自保留许可，不并入 MITNC。
- **不换默认风格**：300+ 风格是「需要时再取」的候选库，不是默认皮肤；页面仍以柔和卡片为默认，换风格须用户明确同意并回写规范。
- **不搬逐帧画布**：夏夏动效库多为 Canvas / SVG / WebGL 按原视频帧时长逐帧驱动（常见 2–4 秒一次性演示），不直接当页面控件使用；本系统组件一律用 CSS `transform` / `opacity` 与 3 曲线 5 时长实现，安卓以 `android/DSTheme.kt` 为准。
- **不取炫技表现**：霓虹、浮光、拟物粒子、弹弓火箭等演示型效果只作交互节奏参考，不进入柔和卡片体系（见 `references/checklists.md › 反 AI 味底线`）。
- **不引入平台错配**：Stringers 动效以 SwiftUI / Expo 为主，网页与安卓只取参数并用 CSS `transform` / `opacity` 重写；夏夏动效库是纯网页实现，可直接用于 Web / WebView，但不把第三方运行库（React / Three.js / GSAP）带进本仓库。
- **不把上游当合规结论**：付费墙、ASO、预检面向 App Store；本系统的合规以 `references/platforms.md`、`references/accessibility.md` 与 `DESIGN.md` 的 Don'ts 为准。
- **非商业许可隔离**：DawnUI 是 PolyForm Noncommercial 1.0.0，与本仓库 MIT + MITNC（允许商用）不同。核心层只可参考思路、不复制其任何代码或资源；表现层的 8 个组件原样隔离在 `expressive/vendor/dawnui/`，**仅限非商业使用**并保留 `Required Notice` 与 `LICENSE.md`，商业项目需先取得作者授权或删除该目录。任何取用都要在交付说明里写明来源与许可（见 `THIRD-PARTY-NOTICES.md`）。
- **不搬 Vela UI 数值与源码**：Vela UI 虽为 MIT 可商用，但其暗底电光青柠色板、7 条曲线、12 档时长、70ms 错峰与霓虹 / WebGL 场景动效都不属于柔和卡片体系；只取组件结构、交互顺序与门禁纪律，数值一律落回 `--ui-*`（3 曲线、5 时长、45ms 错峰、四档圆角）。
- **不静默新增令牌**：上游参数若装不进现有 3 曲线 / 5 时长 / 四档圆角，先回到 `references/tokens.md` 评审并按改动约定同步三处，不在页面里写散值。

## 许可与更新

Stringers、夏夏动效库与 Vela UI 均为 **MIT**，可商用与改编（Vela UI 为本仓库同作者自产上游，核心层只借结构与纪律）；DawnUI 为 **PolyForm Noncommercial License 1.0.0**，非商业免费、商用需作者授权（[许可原文](https://github.com/csuyincs-creator/dawnui/blob/main/LICENSE.md)，分享副本须保留 `Required Notice: Copyright 2026 清晨方白晓 (Fang Baixiao in the morning)`）。核心层只取数值、结构、思路与检查项，不复制实现代码与品牌素材；表现层的受控例外见 `expressive/vendor/README.md`；上游更新频繁（夏夏动效库约每周新增 1–2 期，DawnUI 12 月内已从 180 增至 387 个组件），入口与数量以线上索引 / `catalog.json` / 组件页为准；若路径变化，按各自上游 README 重新核对。
