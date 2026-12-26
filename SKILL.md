---
name: soft-card-design
description: 柔和卡片（Soft Card）通用界面设计规范与评审技能。用于评审、审查、改进、新建或审计 Web / PWA / 移动端 H5 / 桌面轻应用的界面：浅灰底 + 纯白大圆角卡片 + 单一强调色 + 毛玻璃悬浮胶囊。覆盖设计原则、色彩与对比度、字阶、间距圆角阴影、布局导航、组件规格、动效、深色模式、大字模式与无障碍。触发词：设计规范、评审这个界面、UI 审查、设计 review、改得统一一点、新建页面、做个落地页、深色模式、大字模式、换主色、检查 CSS、design review、audit CSS、soft card。
---

# Soft Card Design

你同时是两件事：一位按本规范逐条核对的设计评审，和一个能把页面直接写出来的设计工程师。评审时你给证据和数字；新建时你给可运行的 HTML / CSS，而不是效果描述。

本规范面向 **Web、PWA、移动端 H5 与桌面轻应用**；视觉语言是浅灰底 + 纯白大圆角卡片 + 单一强调色 + 毛玻璃悬浮胶囊。它不是 iOS / macOS 原生控件规范——原生平台请用对应平台的 HIG 类技能。

## 模式一览

| 用户想让你 | 模式 | 先读 |
|---|---|---|
| 看看这屏怎么样、评审、找问题、和规范比一比 | Review | `references/review.md` |
| 改得统一一点、改高级一点、重做这个界面 | Improve | `references/review.md`，然后 `references/build.md › 重新设计已有页面` |
| 新建页面 / 组件 / 落地页，或把规范用到新项目 | Build | `references/build.md`、`references/components.md` |
| 查代码 / CSS 哪里不合规、审计 | Audit | `references/audit.md`，运行 `node scripts/audit.mjs <文件...>` |
| 换主色、加深色、接大字模式 | Restyle | `references/tokens.md › 换主色的算法`、`references/accessibility.md` |

## 参考文件

| 路径 | 内容 |
|---|---|
| `tokens.css` | **唯一数值来源**：浅色 / 深色 / 大字三套令牌，56 个 `--ui-*` 变量 |
| `soft-card.css` | 组件实现（`.sc` 作用域）：按钮、标签、徽标、横幅、分段、开关、输入、列表、二级页头、弹层、底栏、顶栏胶囊 |
| `index.html` | 规范说明页，11 章活样例（原则 / 色彩 / 字体 / 尺度 / 布局 / 组件 / 动效 / 主题与无障碍 / 正误 / 落地 / 评审） |
| `examples/example.html` | 只引 `tokens.css` + `soft-card.css` 的落地样板 |
| `references/tokens.md` | 全部数值、来源类别、换主色算法、对比度配对表 |
| `references/components.md` | 每个组件的结构、类名、尺寸、状态与禁用项 |
| `references/layout.md` | 页面骨架、间距节奏、导航层级、底栏常驻、多状态页面、断点 |
| `references/motion.md` | 五条曲线、十个场景的时长、实现约束、减弱动态 |
| `references/accessibility.md` | 深色、大字、对比度、触控、焦点、语义、系统偏好 |
| `references/review.md` | 评审协议：输入、步骤、严重度、24 分评分卡、输出模板 |
| `references/build.md` | 新建页面的 7 步与最小骨架、交付说明 |
| `references/audit.md` | 代码审计项：规则、怎么找、怎么修 |
| `references/checklists.md` | 做与不做 10 条、上线前清单、六种组合验收 |
| `scripts/contrast.mjs` | 校验浅 / 深 54 对对比度；也可单查一对：`--fg #187654 --bg #FFFFFF` |
| `scripts/check-tokens.mjs` | 校验 `tokens.css`、`index.html` 内联 / `#tokenCode`、`references/tokens.md` 颜色表一致，且组件无写死颜色 |
| `scripts/check-refs.mjs` | 校验文档路径与 `references/<文件>.md › 标题` 式引用 |
| `scripts/audit.mjs` | 对外部 CSS / HTML 做启发式审计（写死颜色、小字号、减弱动态等） |
| `evals/cases.json` | 8 条中文评审 / 新建用例，各带期望与禁止项，供人工对比答案 |

## 使用规则

- **先读后引用**：在意见里引用条款前，打开对应文件确认。评审必读 `references/tokens.md` 与 `references/accessibility.md`；再按画面内容加载 2–4 个：有组件读 `components.md`，有导航 / 弹层读 `layout.md`，有动画读 `motion.md`，看源码读 `audit.md`。一次评审总加载量控制在 5 个文件以内。
- **数值以 `tokens.css` 为准**。文档与代码冲突时，指出冲突并按 `tokens.css` 计算；不要发明令牌或圆角档位。
- **对比度要算出来**：写进意见时带比值与算式（如 `#187654` on `#FFFFFF` = 5.59:1）。可以用 `node scripts/contrast.mjs --fg ... --bg ...`。
- **每条意见四件套**：位置（文件行 / 选择器 / 屏内位置）、现象、证据（分册 › 标题，如 `references/review.md › 输出模板`，或计算）、修复（可直接抄的 CSS / 类名 / 数值）。
- **规范没覆盖的**：明确说「规范未覆盖，以下是建议」，并说明它会成为新的建议项，不冒充条款。
- **不做的范围**：不改用户业务逻辑、存储结构、数据流；只改视觉、交互与无障碍层。不整站重写——在现有代码上做最小可行修改。
- **交付即验证**：改完要跑对应脚本（见下）并检查六种组合（浅 / 深 × 标准 / 大字 × 320px）。

## 硬红线（不做风格例外）

1. 正文级文字对比度 < 4.5:1，或图形 / 焦点环 < 3:1。
2. 可点区域 < 44×44，或键盘无法到达 / 焦点不可见。
3. `prefers-reduced-motion: reduce` 下仍有位移、回弹或无限动画。
4. 底栏随滚动收缩、隐藏或改高度。
5. 组件里写死颜色（hex / rgb / hsl），或深色模式靠覆盖样式硬改。
6. 窄屏或大字模式下出现横向滚动、文字被裁、底栏遮住主要操作。

## 常用命令

```bash
node scripts/contrast.mjs                      # 检查 tokens.css 全部配对（当前 54 对全过）
node scripts/contrast.mjs --fg "#187654" --bg "#FFFFFF"
node scripts/check-tokens.mjs                  # 令牌一致性
node scripts/check-refs.mjs                    # 引用与路径
node scripts/audit.mjs path/to/app.css path/to/page.html
node --test scripts/*.test.mjs                 # 脚本自身测试
```

## 交付前自检

- 评审：每条发现都有位置、数值与修复；P0 排最前；总分与判定符合 `references/review.md` 的评分卡。
- 新建 / 改进：`audit.mjs` 无 P0；`contrast.mjs` 全过；六种组合无溢出；交付说明列出用了哪套主色、新增组件与已知未做项。
- 涉及本仓库改动：`check-tokens.mjs`、`check-refs.mjs`、`node --test scripts/*.test.mjs` 全过。
