# 做与不做 · 上线清单

用于评审与交付前自查。每条对应规范的具体章节，点击不到条目时回到 `index.html` 对应章节查看活样例。两个下游项目真实踩过的雷见 `references/pitfalls.md`。

## 做与不做（10 条速查）

| # | 应该这样（做） | 不要这样（不做） |
|---|---|---|
| 1 | 卡片放在浅灰底上，用留白和 28 大圆角分组 | 给卡片加 1px 灰描边或重投影 |
| 2 | 文字与按钮用 `primary-strong`，图标与图形用 `primary` | 用 `primary` 中等明度在浅底上写正文 |
| 3 | 列表主文案 600，副文案 12px `ink-3` 单行省略 | 列表行没有副文案省略，长文本把行撑破 |
| 4 | 弹层、二级页从正确方向进场，能被返回键逐级关闭 | 用弹层承载需要整页阅读的内容，或返回直接跳首页 |
| 5 | 复用四档圆角、阴影令牌（`sm` / `md` / `card`，另 `lg` / `glass-shadow`）、三条曲线 | 每个组件自造圆角、阴影、缓动 |
| 6 | 一屏只有一个主要操作（`.sc-btn-primary`） | 同屏并排两个主按钮互相抢戏 |
| 7 | 失败用浅暖底 + 深暖字，说明原因和下一步 | 用刺眼正红、感叹号或大叉渲染普通失败态 |
| 8 | 底栏常驻，不因滚动收缩、隐藏或改变高度 | 滚动后把底栏缩成迷你条 / 自动隐藏 |
| 9 | 颜色全部来自 `var(--ui-*)`，可一键换主色 | 在组件里写死 `#hex`、`rgb()`、`hsl()` |
| 10 | 动效只解释因果，并支持 `prefers-reduced-motion` | 循环呼吸 / 漂浮 / 抖动装饰，或减弱动态下仍在位移 |

补充「不做」：纯黑背景配纯白正文；用透明度低于 60% 的颜色写文字；只靠颜色表达状态；用「看起来不够高级」代替具体问题；缺现成模式时不在仓库里重复造轮子——先按 `references/upstream.md` 查 Stringers 上游，取回只留参数与结构并映射到本系统，上游资产不入库。

## 反 AI 味底线

改写自 [Stringers](https://github.com/komako-workshop/stringers) 的 Stringers 仓库 `skills/stringers/` 下的 `craft-floor.md`（MIT），按网页 + 安卓与柔和卡片风格调整。查的是「AI 随手糊出来的套路」，不改变上面的数值条款；评审严重度见 `references/review.md › 反 AI 味检查`。

- **真实内容**：不放 Lorem ipsum；不编评分、用户数、销量、评价或徽章；不造紧迫倒计时；会员 / 付费的价格与关键费用不隐藏；不为凑版面删真实功能或编假数字。
- **真实数据代替装饰**：不用渐变文字；不用装饰性进度环、迷你趋势图或「大数字指标」盒代替真实内容。
- **图标节制**：不为每一行列表都贴彩色圆角方块图标底——`.sc-r-ico` 只给确实需要扫读区分的行，纯文字行直接 `.sc-r-txt` + `.sc-chev`；不用 emoji 当图标（统一一套线性图标，已有条款）。
- **标题不加小帽子**：不在每个标题上方叠 kicker / eyebrow 微型标签。
- **不卡中卡、不复制圆角**：卡片内改用 `surface-muted` 区块或分隔线；容器 / 按钮 / 标签按四档圆角与嵌套规则来，不把同一档圆角套到所有东西上（已有条款，评审时重查）。
- **不炫技**：`backdrop-filter` 只在底栏、顶栏胶囊、弹层遮罩；卡片与内容不常驻模糊（已有条款）。
- **不伪造身份感**：不用皇冠、钻石、闪光贴纸或「PRO」气泡暗示会员 / 高级；会员权益用文字说清。
- **文案克制**：副标题优先 1 行，去掉重复解释的页脚；不卖萌、不感叹、不制造焦虑（呼应已有文案条款）。

## 上线前检查清单

### 视觉

- [ ] 所有颜色通过 `var(--ui-*)`，组件文件无写死颜色（`scripts/audit.mjs` 无 P0）；主色对比度不达标时用 `suggest-contrast.mjs` 求合规色，不靠手调
- [ ] 启动图标是中性浅底 + 主色图形，没有把 `primary` 满铺当底（`DESIGN.md › App Icon`）
- [ ] 只有一个强调色；金色只用于荣誉/提示，暖色只用于警示/错误
- [ ] 卡片 28 圆角、无描边、`--ui-shadow-card`，卡片间距 12
- [ ] 圆角只用 12 / 16 / 28 / 999（圆形 50%）；间距落 4px 网格
- [ ] `backdrop-filter` 只出现在悬浮层（底栏、顶栏胶囊、弹层遮罩）

### 字体

- [ ] 最小字号 12px（底栏标签 11px 例外）
- [ ] 字阶按 `references/tokens.md`；大字模式只放大 `--ui-fs-*`
- [ ] 长文本有换行 / 省略策略；长数字用 `tabular-nums` 或允许换行

### 交互

- [ ] 可点区域 ≥ 44×44，相邻目标 ≥ 8
- [ ] `:focus-visible` 焦点环 2px `--ui-focus`，键盘可走通一屏
- [ ] 弹层 / 二级页：`Esc`、遮罩、返回按钮可关，焦点自动移入并还原
- [ ] 安卓页面逐层返回全覆盖：全屏灯箱 → 弹层/菜单/确认框 → 全屏展开层 → 二级页/子页 → 非首页页签回首页，一级首页才退出；只暴露 `window.dsBack()` 一个入口，不自造名字；`node scripts/check-backkey.mjs <页面.html> --shell <壳文件>` 0 条 P0
- [ ] 每个能打开的浮层都实测过一次系统返回（返回后该层关闭、仍在原页）；新增浮层同步登记进 `dsBack()` 并补回归
- [ ] 底栏 64 高、指示器滑动 0.40s、再点当前页签回顶
- [ ] 按压缩放与回弹符合 `references/motion.md`（松手 0.40s spring、图标 0.82 → 1.065 → 1）；无整页「刷新感」
- [ ] 组件里无裸写 `ease` / `linear` 关键字；45ms 只出现在 `transition-delay` / `animation-delay` 的错峰里
- [ ] JS 等待时长读 `--ui-dur-*` 或由 `transitionend` 驱动，不裸写毫秒数；补间只用 `performance.now()`，不与 rAF 回调时间戳混用（安卓 WebView 时钟分叉会让动画停不下来）

### 主题与无障碍

- [ ] 浅色 / 深色两套均通过 `node scripts/contrast.mjs`（全部 54 对）
- [ ] 深色只换令牌；深色下卡片层级靠阴影与底色差
- [ ] `prefers-reduced-motion: reduce` 下无位移、回弹、错峰动画
- [ ] `html[data-bigfont]` 与 320px 窄屏下无横向滚动、无文字裁切
- [ ] 页面允许缩放（不设 `user-scalable=no`），200% 仍可用
- [ ] 图标按钮有 `aria-label`，装饰图标 `aria-hidden="true"`
- [ ] 开关 `role="switch"` + `aria-checked`；分段 `role="tablist"` + `aria-selected`；当前页签 `aria-current="page"`
- [ ] 步进器：加减按钮有 `aria-label`、输入 `role="spinbutton"` 且 `aria-valuenow` 随值同步；到 min / max 对应按钮 `disabled` 且去阴影补静态描边（不只变淡）；按压 / 数值变化 / 边界有轻反馈；长按连发到限、移出、失焦即停且松手不额外跳步；不显示原生 number spinner

### 交互可用性

- [ ] 拖拽 / 滑动中，指针移出控件后松手可取消，不误触发选中
- [ ] 可切换控件支持键盘（方向键 / Tab / Enter / Space），重复点选当前项也有按压反馈；步进器支持 ↑↓ / PageUp / PageDown / Home / End，空值或越界提交会回退 / 夹紧，输入即时过滤非数字
- [ ] 动画可被中断并从当前姿态接住下一次交互，不锁死、不排队
- [ ] 页面状态变化有文字或 `aria-live` 播报，不只靠动画表达结果
- [ ] `prefers-reduced-motion: reduce` 跟随系统，默认无需用户手动关闭；令牌层兜底之外，独立组件 / 单文件 HTML 仍保留显式守卫，JS 补间前也查询媒体查询
- [ ] 提供 `html[data-motion="reduce"]` 手动 kill-switch，与媒体查询走同一套降级结果

### 状态与内容

- [ ] 空态、加载、错误、禁用四种状态都有设计
- [ ] 错误信息说明原因与下一步，不弹窗打断
- [ ] 状态不只靠颜色（同时有文字 / 数字 / 图形变化）

### 上游取用

- [ ] 缺现成风格 / 动效 / 流程 / 设计 Skill 时已按 `references/upstream.md` 查上游（Stringers 移动端 / 风格 / 流程 / Skill，夏夏动效库网页动效，DawnUI 网页微交互），没有自造轮子
- [ ] 涉及 DawnUI 时只借交互思路，未复制代码 / 单文件 HTML / 素材；商业项目未取用其实现或派生，来源与 PolyForm 非商业许可已注明
- [ ] 取用只抽参数 / 结构并换成 `--ui-*` 令牌与三曲线五时长；注明来源（项目 / 路径 / MIT）
- [ ] 仓库与交付物中无上游源码、ZIP、风格卡、截图、提示词原文或素材；无 SwiftUI / Expo 依赖与逐帧画布运行库，无霓虹 / 浮光 / 拟物粒子炫技
- [ ] 表现层页面（`data-surface="expressive"`）：只用 `expressive/vendor/` 现成组件与核心 `.sc-*`，未手搓微交互；同屏 ≤ 2 个主动动效（演示页 ≤ 3 个）
- [ ] 表现层令牌只用 `--ex-*`（5 时长 + 3 曲线 + 错峰 70ms），未覆盖 `--ui-*`；`prefers-reduced-motion` 下关闭动效，滚动揭示默认可见
- [ ] 商业交付已删除 `expressive/vendor/dawnui/`（或取得授权）；夏夏保留 `LICENSE.txt`；DawnUI 保留 `Required Notice` 与 `LICENSE.md`

### 交付前命令

```bash
node scripts/contrast.mjs tokens.css             # 改过令牌或主色
node scripts/audit.mjs <css|html 文件...>        # 审计外部项目
node scripts/check-backkey.mjs <页面.html> --shell <壳文件>  # 安卓 WebView 壳返回键契约
node scripts/check-tokens.mjs                    # 改过本仓库
node scripts/check-css.mjs                       # 组件与示例页无字面量 / 无裸写 ease
node scripts/check-presets.mjs                   # 换主色 / 预设层协议门禁
node scripts/check-refs.mjs                      # 改过本仓库文档
node scripts/check-expressive.mjs                # 改过表现层 / vendor / showcase
node --test scripts/*.test.mjs                   # 脚本自身测试
```

## 六种组合验收

| 组合 | 怎么查 |
|---|---|
| 浅色 · 标准字 · 390px | 默认打开 |
| 浅色 · 标准字 · 320px | 缩窄窗口，无横滚 / 裁切 |
| 深色 · 标准字 · 390px | `data-theme="dark"` |
| 深色 · 标准字 · 320px | 同上缩窄 |
| 浅色 · 大字 · 320px | `data-bigfont` + 320px，大数字是否被迫收一档 |
| 深色 · 大字 · 390px | 两者同时 |

任一种出现横向滚动、文字被裁、底栏遮住操作、焦点环不可见，即未完成。
