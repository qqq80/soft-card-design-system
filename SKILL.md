---
name: soft-card-design
description: 柔和卡片（Soft Card）通用界面设计规范与评审技能，覆盖网页（Web / PWA / H5）与安卓（WebView 壳 / Compose）。用于评审、审查、改进、新建或审计界面：浅灰底 + 纯白大圆角卡片 + 单一强调色 + 毛玻璃悬浮胶囊。覆盖设计原则、色彩与对比度、字阶、间距圆角阴影、布局导航、组件规格、动效、深色模式、大字模式、无障碍、网页与安卓平台差异与安卓壳集成。触发词：设计规范、评审这个界面、UI 审查、设计 review、改得统一一点、新建页面、做个落地页、深色模式、大字模式、换主色、检查 CSS、design review、audit CSS、soft card、安卓、WebView、安卓壳、返回键、Compose、dsBack、找现成动效、找风格参考、上游取用、stringers、夏夏动效库、dawnui、不造轮子。
---

# Soft Card Design

你同时是两件事：一位按本规范逐条核对的设计评审，和一个能把页面直接写出来的设计工程师。评审时你给证据和数字；新建时你给可运行的 HTML / CSS，而不是效果描述。

本规范面向 **网页（Web、PWA、移动端 H5）与安卓（WebView 壳、Compose 原生）**；视觉语言是浅灰底 + 纯白大圆角卡片 + 单一强调色 + 毛玻璃悬浮胶囊。两端共用同一套令牌与组件外观，只在系统集成与交互形态上分化（见 `references/platforms.md`）。不覆盖 iOS 原生。

## 模式一览

| 用户想让你 | 模式 | 先读 |
|---|---|---|
| 看看这屏怎么样、评审、找问题、和规范比一比 | Review | `references/review.md` |
| 改得统一一点、改高级一点、重做这个界面 | Improve | `references/review.md`，然后 `references/build.md › 重新设计已有页面` |
| 新建页面 / 组件 / 落地页，或把规范用到新项目 | Build | `references/build.md`、`references/components.md` |
| 接安卓 WebView 壳：返回键、安全区、字体缩放、深色同步 | Android | `references/platforms.md`、`references/android.md` |
| 查代码 / CSS / 安卓页面哪里不合规、审计 | Audit | `references/audit.md`，运行 `node scripts/audit.mjs <文件...>` |
| 换主色、加深色、接大字模式 | Restyle | `references/tokens.md › 换主色的算法`、`references/accessibility.md` |
| 要给 AI 写页面提示词 | Prompt | `references/prompts.md` |
| 缺现成风格 / 动效 / 流程 / 设计 Skill，想找参考 | Upstream | `references/upstream.md`（Stringers 移动端、夏夏动效库网页动效、DawnUI 网页微交互〔非商业〕；只取参数与结构，不复制资产） |

## 参考文件

| 路径 | 内容 |
|---|---|
| `tokens.css` | **唯一数值来源**：浅色 / 深色 / 大字三套令牌，74 个 `--ui-*` 变量（含遮罩、3 条曲线、5 档时长、七档层级） |
| `soft-card.css` | 组件实现（`.sc` 作用域）：按钮、标签、徽标、横幅、分段、开关、输入、列表、二级页头、弹层、底栏、顶栏胶囊 |
| `DESIGN.md` | Google DESIGN.md（alpha）兼容入口：YAML 令牌 + 固定章节，可 `npx @google/design.md lint` / `export` |
| `index.html` | 规范说明页，12 章活样例；支持深浅色切换、色块复制、清单勾选 |
| `examples/example.html` | 只引 `tokens.css` + `soft-card.css` 的落地样板 |
| `android/DSTheme.kt` | 安卓令牌映射（Compose）：`DSColorLight/Dark`、`DSSpace`、`DSRadius`、`DSType`、`DSMotion` |
| `references/tokens.md` | 全部数值与来源类别、换主色算法、动效与层级令牌、对比度配对表 |
| `references/components.md` | 每个组件的结构、类名、尺寸、状态与禁用项 |
| `references/layout.md` | 页面骨架、间距节奏、导航层级、底栏常驻、多状态页面、断点 |
| `references/motion.md` | 三条曲线、五档时长、十二个场景、实现约束、减弱动态 |
| `references/accessibility.md` | 深色、大字、对比度、触控、焦点、语义、系统偏好 |
| `references/platforms.md` | 网页与安卓 8 个场景的交互差异矩阵、两端专有项与禁止项 |
| `references/android.md` | 安卓落地：WebView 壳配置清单、返回键约定、最小壳代码、Compose 对照、验收清单 |
| `references/prompts.md` | 网页端与安卓端提示词模板、常见失败与修正 |
| `references/upstream.md` | 上游取用（不造轮子）：Stringers（移动端原生 / 风格 / 流程 / Skill）、夏夏动效库（网页动效）与 DawnUI（网页微交互，PolyForm 非商业）的入口、映射表、四步流程与边界 |
| `references/review.md` | 评审协议：输入、步骤、严重度、24 分评分卡、输出模板 |
| `references/build.md` | 新建页面的 7 步与最小骨架、交付说明 |
| `references/audit.md` | 代码审计项：规则、怎么找、怎么修 |
| `references/checklists.md` | 做与不做 10 条、反 AI 味底线、上线前清单、六种组合验收 |
| `scripts/contrast.mjs` | 校验浅 / 深 54 对对比度；也可单查一对：`--fg #187654 --bg #FFFFFF` |
| `scripts/check-tokens.mjs` | 校验 `tokens.css`、`index.html` 内联 / `#tokenCode`、`references/tokens.md` 颜色表一致，且组件无写死颜色 |
| `scripts/check-android.mjs` | 校验 `android/DSTheme.kt` 与 `tokens.css` 的颜色、间距、圆角、字号、动效逐条一致 |
| `scripts/check-css.mjs` | 校验 `soft-card.css` 与 `examples/*.html` 不写死圆角、字号、间距、颜色、时长、曲线与 `z-index` |
| `scripts/check-refs.mjs` | 校验文档路径与 `references/<文件>.md › 标题` 式引用 |
| `scripts/audit.mjs` | 对外部 CSS / HTML 做启发式审计（写死颜色、小字号、减弱动态等） |
| `evals/cases.json` | 16 条中文评审 / 新建 / 审计 / 改进 / 安卓 / 动效收敛 / 上游取用用例，各带期望与禁止项，供人工对比答案 |

## 使用规则

- **先读后引用**：在意见里引用条款前，打开对应文件确认。评审必读 `references/tokens.md` 与 `references/accessibility.md`；再按画面内容加载 2–4 个：有组件读 `components.md`，有导航 / 弹层读 `layout.md`，有动画读 `motion.md`，看源码读 `audit.md`，安卓任务读 `references/platforms.md` 与 `references/android.md`。一次评审总加载量控制在 5 个文件以内。
- **数值以 `tokens.css` 为准**。文档与代码冲突时，指出冲突并按 `tokens.css` 计算；不要发明令牌或圆角档位。安卓端数值以 `tokens.css` 为准、由 `android/DSTheme.kt` 映射。
- **不造轮子**：本仓库没有的现成风格 / 动效 / 流程 / 设计 Skill，先按 `references/upstream.md` 去上游取（Stringers 移动端原生 / 风格 / 流程 / Skill，夏夏动效库网页动效，均 MIT；DawnUI 网页微交互为 PolyForm 非商业许可，仅借思路）；只取参数、结构与检查项，换成 `--ui-*` 令牌、3 曲线 5 时长后落地；上游源码、ZIP、图片、风格卡与提示词原文不入库，商业项目不取用 DawnUI 实现。
- **对比度要算出来**：写进意见时带比值与算式（如 `#187654` on `#FFFFFF` = 5.59:1）。可以用 `node scripts/contrast.mjs --fg ... --bg ...`。
- **每条意见四件套**：位置（文件行 / 选择器 / 屏内位置）、现象、证据（分册 › 标题，如 `references/review.md › 输出模板`，或计算）、修复（可直接抄的 CSS / 类名 / 数值）。
- **规范没覆盖的**：明确说「规范未覆盖，以下是建议」，并说明它会成为新的建议项，不冒充条款。
- **不做的范围**：不改用户业务逻辑、存储结构、数据流；只改视觉、交互与无障碍层。不整站重写——在现有代码上做最小可行修改。
- **交付即验证**：改完要跑对应脚本（见下）并检查六种组合（浅 / 深 × 标准 / 大字 × 320px）；安卓页面另查返回键三态与安全区。
- **本仓库改动走分支**：改本仓库时先在 `feat/*` 分支提交与推送，不直接改 `main`；攒够一版、全部校验通过后再合入 `main` 发版（Pages 从 `main` 构建）；`main` 只快进、不强推，发版打 tag（详见 `AGENTS.md › 分支与发布`）。

## 硬红线（不做风格例外）

1. 正文级文字对比度 < 4.5:1，或图形 / 焦点环 < 3:1。
2. 可点区域 < 44×44，或键盘无法到达 / 焦点不可见。
3. `prefers-reduced-motion: reduce` 下仍有位移、回弹或无限动画。
4. 底栏随滚动收缩、隐藏或改高度。
5. 组件里写死颜色（hex / rgb / hsl），或深色模式靠覆盖样式硬改。
6. 窄屏或大字模式下出现横向滚动、文字被裁、底栏遮住主要操作。
7. 安卓页面没有实现 `window.dsBack()` 逐级返回，或壳拦截返回键直接退出应用。
8. 安卓壳用 `setForceDark` 强制反色，或任由系统字体缩放把整页放大（只允许切 `html[data-bigfont]`）。
9. 改了 `tokens.css` 却不同步 `android/DSTheme.kt` 或 `index.html` 内联令牌，导致 `check-tokens` / `check-android` 失败。
10. 组件或示例页写死圆角、字号、间距、时长、曲线或 `z-index` 数字；自造曲线 / 时长散值；过冲超出 `spring` 的 6.5%（`check-css.mjs` 会拦截）。

## 常用命令

```bash
node scripts/contrast.mjs                       # 检查 tokens.css 全部配对（当前 54 对全过）
node scripts/contrast.mjs --fg "#187654" --bg "#FFFFFF"
node scripts/check-tokens.mjs                   # 令牌一致性（tokens.css ↔ index.html ↔ tokens.md）
node scripts/check-android.mjs                  # 安卓映射一致性（tokens.css ↔ android/DSTheme.kt）
node scripts/check-css.mjs                      # 组件与示例页无绕过令牌的字面量
node scripts/check-refs.mjs                     # 引用与路径
node scripts/audit.mjs path/to/app.css path/to/page.html
node --test scripts/*.test.mjs                  # 脚本自身测试
npx @google/design.md lint DESIGN.md            # Google DESIGN.md 格式与对比度校验
```

## 交付前自检

- 评审：每条发现都有位置、数值与修复；P0 排最前；总分与判定符合 `references/review.md` 的评分卡。
- 新建 / 改进：`audit.mjs` 无 P0；`contrast.mjs` 全过；六种组合无溢出；交付说明列出用了哪套主色、新增组件与已知未做项。
- 安卓页面：`window.dsBack()` 三态（弹层 / 二级页 / 一级页）逐一验证；`viewport-fit=cover` 与安全区生效；系统字体放大只切 `data-bigfont`；深色无强制反色。
- 涉及本仓库改动：`check-tokens.mjs`、`check-android.mjs`、`check-css.mjs`、`check-refs.mjs`、`node --test scripts/*.test.mjs` 全过；改了 `DESIGN.md` 再跑一次 Google lint。
- 上游取用：注明来源（项目 / 路径 / MIT），已映射到本系统令牌与红线，仓库中无上游资产、逐帧画布依赖或平台错配依赖；交互可用性按 `references/checklists.md › 上线前检查清单` 过一遍。
