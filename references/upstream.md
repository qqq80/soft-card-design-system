# 上游取用（不造轮子）

先查现成的，再考虑自己写。需要新视觉风格、新动效手感、新交互流程或专项设计 Skill 时，先按本文去上游 [Stringers](https://github.com/komako-workshop/stringers)（MIT）取，再按本系统的令牌、平台与反 AI 味底线落地。

**轻量原则**：上游资产不进本仓库（不复制、不 vendor），本文只保留入口、映射与边界；需要时现取现用，取回后换成 `--ui-*` 令牌与 `soft-card.css` 类，不整段搬运源码与素材。

## 何时查上游

- 本仓库 `tokens.css`、`soft-card.css`、`references/` 已有现成的 → 直接用本仓库的，不查上游。
- 本仓库没有、需要新方向（新风格、新动效、新流程、新设计 Skill）→ 先查 Stringers，不重新发明。
- 上游只作「参数 / 结构 / 检查项」来源：取回必须落在本系统的数值与红线内，不改变默认的柔和卡片体系（除非用户明确要求换风格）。

## 取用映射表

| 需要什么 | 去 Stringers 哪里取（现成） | 落到本项目的约束 |
|---|---|---|
| 新视觉风格、配色、字体气质 | 300+ 品牌风格卡：仓库 `design-md/<brand>/DESIGN.md`；iOS 风格库：`https://stringers.io/styles/`（索引 `styles/index.tsv`，卡片 `cards/<slug>.md`，参考图 `refs/<slug>.jpg`） | 只取色板关系、字阶对比、密度与材质思路；换成 `tokens.css` 的 5 个主色令牌与 8 档字阶，圆角仍四档（12 / 16 / 28 / 999）；不整套换皮，除非用户明确要换风格并确认回写规范 |
| 动效手感、微交互、弹簧参数 | `https://stringers.io/motion/`：索引 `motion/index.tsv`（13 类 100 个 60fps 动效），单文件源码 `motion/code/swiftui/<slug>.swift`、`motion/code/expo/<slug>.tsx` | 只抽弹簧参数、节奏、手势与状态顺序；映射到本系统 3 条曲线、5 档时长（100–500ms），过冲只留 `spring` 且 ≤6.5%；只做 `transform` / `opacity`；不引入 Skia / Reanimated 依赖，不搬 SwiftUI / Expo 壳 |
| 交互流程、引导、弹层、付费墙 | `https://stringers.io/flows/`：索引 `flows/index.tsv`、卡片 `flows/cards/<slug>.md`、截图 `https://stringers.io/flows/img/<slug>/NN.jpg`（160 组真机流程，含营收与 `backlash_pct`） | 只取步骤结构、信息层级与节奏；不抄品牌与文案；不造假倒计时 / 假社会证明；付费相关保留清晰价格、周期、恢复购买与条款；`backlash_pct` 高的当反面教材 |
| 去 AI 味与工艺底线 | 上游 `skills/stringers/` 下的 `craft-floor.md` | 已按网页 + 安卓改写入 `references/checklists.md › 反 AI 味底线`；新增检查项先查上游，再补本仓库 |
| 动效 60fps 与栈注意事项 | 上游 `skills/stringers/` 下的 `motion.md`、`mobile-stacks.md` | 合成层与减弱动态纪律已纳入 `references/motion.md › 实现约束`；安卓 / 网页以本仓库 `references/android.md`、`references/platforms.md` 为准，不套 iOS 的 Liquid Glass / SwiftUI 习惯 |
| 开源设计 Skill（网页 / 视频 / 图表 / 演示等） | `https://stringers.io/skills/`（780+ 已测开源设计 Skill，数据包 `https://stringers.io/skills/data/skills-cards.tar.gz`） | 只在确需专项 Skill 时按上游 `skills/stringers/` 下的 `design-skills.md` 的方法筛选；选完按本系统令牌落地，不直接装进本仓库 |
| 提审预检（iOS / App Store） | 仓库 `skills/stringers/scripts/stringer-preflight`（只读 Python 扫描） | 只针对 iOS 提审；本仓库覆盖网页 + 安卓，当前不跑。做 iOS 时按上游 `skills/stringers/` 下的 `preflight.md` 使用 |
| 市场、定价、ASO、推广视频 | 上游 `skills/stringers/` 下的 `research.md`、`market.md`、`aso.md`、`ads.md` | 超出本规范范围；需要时按上游 `skills/stringers/SKILL.md` 的路由单独取，不并入本系统 |

索引都可零登录下载（不需要 API Key）：

```bash
curl -fsS https://stringers.io/styles/index.tsv -o /tmp/stringers-styles.tsv
curl -fsS https://stringers.io/motion/index.tsv -o /tmp/stringers-motion.tsv
curl -fsS https://stringers.io/flows/index.tsv  -o /tmp/stringers-flows.tsv
```

上游数量与路径会更新，具体以索引与仓库为准；需要整份技能时按上游 README 安装（`npx skills add komako-workshop/stringers` 或 `git clone`），本仓库不复制。

## 取用流程

1. **查本仓库**：先看 `soft-card.css` 与 `references/` 是否已有；确无再取上游，不重复造轮子。
2. **挑 1–3 个候选**：用索引 TSV 按类别 / 骨架 / 手势筛选，看 1–2 个参考图或源码，不做大范围搬运。
3. **只取参数与结构**：记下来源（项目、路径、MIT 许可）与提炼出的参数 / 步骤 / 检查项；不复制源码、图片、风格卡或 Skill 包进本仓库。
4. **映射并校验**：换成 `--ui-*` 令牌、3 条曲线、5 档时长、四档圆角、反 AI 味底线与平台差异（`references/platforms.md`）；改完跑 `node scripts/contrast.mjs`、`node scripts/check-css.mjs`、`node scripts/audit.mjs <页面>` 与六种组合验收。

## 取用边界

- **不 vendor**：Stringers 的 `design-md/` 风格卡、动效源码、流程卡、截图、ASO 渲染器、设计 Skill 数据包都不进本仓库；本仓库只保留本文的入口与规则，保持轻量。
- **不换默认风格**：300+ 风格是「需要时再取」的候选库，不是默认皮肤；页面仍以柔和卡片为默认，换风格须用户明确同意并回写规范。
- **不引入平台错配**：上游动效以 SwiftUI / Expo 为主，网页与安卓只取参数并用 CSS `transform` / `opacity` 重写；安卓以 `android/DSTheme.kt` 为准。
- **不把上游当合规结论**：付费墙、ASO、预检面向 App Store；本系统的合规以 `references/platforms.md`、`references/accessibility.md` 与 `DESIGN.md` 的 Don'ts 为准。
- **不静默新增令牌**：上游参数若装不进现有 3 曲线 / 5 时长 / 四档圆角，先回到 `references/tokens.md` 评审并按改动约定同步三处，不在页面里写散值。

## 许可与更新

Stringers 为 MIT 许可，可商用与改编；本仓库只取数值、结构、思路与检查项，不复制实现代码与品牌素材。上游更新频繁，入口与数量以线上索引为准；若路径变化，按上游 `skills/stringers/` 下 `SKILL.md` 的路由重新核对。
