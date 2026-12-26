# AI 提示词模板

生成页面前，把对应模板整段贴给 AI，并在同一会话中提供 `SKILL.md`、`tokens.css`、`soft-card.css`（或安卓端的 `android/DSTheme.kt`）。模板里的数值与令牌均以仓库文件为准；冲突时以 `tokens.css` 为准。

缺现成风格 / 动效 / 流程时，先按 `references/upstream.md` 去 Stringers 上游取 1–3 个候选，只抽参数与结构并换成本系统令牌；不要自己造新曲线 / 时长 / 圆角，也不要把上游源码或素材粘进交付。

## 模板一：网页端

```text
你正在为本项目生成网页界面。动手前必须完整读取：
- SKILL.md（模式与红线）
- tokens.css（唯一数值来源）
- soft-card.css（现成组件类）
- references/tokens.md、references/components.md、references/layout.md、references/motion.md（按需）

执行规则
1. 只使用语义令牌 var(--ui-*) 与 .sc-* 组件类；不写任何 hex / rgb / hsl，不新造颜色、间距、圆角、曲线。
2. 视觉基因：浅灰底 --ui-bg + 纯白 28 圆角卡片 --ui-surface + 单一主色（图形 --ui-primary / 文字与主按钮 --ui-primary-strong / 浅底 --ui-primary-soft）+ 悬浮胶囊底栏。主色只有一组，不同时用第二个强调色。
3. 页面骨架：.sc.sc-page > .sc-wrap > .sc-head（大标题 38px/800 + 副标 13px ink-3）+ 多张 .sc-card（卡片间距 12，内边距 16 20，无描边，shadow-card）。底栏 .sc-tabbar 高 64、胶囊圆角、宽同内容列，3–5 个页签，常驻不收缩。
4. 一屏只有一个 .sc-btn-primary；次要动作用 .sc-btn-ghost，删除/清除用 .sc-btn-warn；可点区域 ≥ 44×44。
5. 字号只用规定字阶（38 / 28 / 23 / 17 / 15 / 13 / 12；底栏标签 11 例外），最小 12px（仅底栏标签 11）；数字加 font-variant-numeric: tabular-nums；长文本单行省略或换行，不撑破卡片。
6. 间距只用 4 / 8 / 12 / 16 / 20 / 24 / 32 / 40（4px 网格）；圆角只用 12 / 16 / 28 / 999（圆形 50%）。
7. 动效只用 transform 与 opacity：时长取 var(--ui-dur-press / fast / base / slow / enter)，曲线取 var(--ui-ease-standard / emphasized / spring)；禁止动画 width / height / top / left / margin / padding；禁止循环装饰动画；必须包含 prefers-reduced-motion: reduce 降级（关闭位移、回弹与错峰）。
8. 状态齐全：默认 / 悬停 / 按下 / :focus-visible（2px var(--ui-focus)）/ 禁用（opacity .45 且不可点）/ 加载；空态一句说明 + 一个主操作；错误用 alert-soft 底 + alert-ink 字写清原因与下一步，不用弹窗打断。
9. 深色与大字只换令牌：html[data-theme="dark"] 与 html[data-bigfont]；不得为深色或大字单写组件样式；320px 宽六种组合（浅/深 × 标准/大字 × 320px）无横向滚动、无文字裁切、底栏不遮主操作。
10. 文案：动词 + 结果（"保存修改"而非"确定/提交"）；无 emoji、无感叹号；用中文全角标点；输入框必须有可见标签或 aria-label。
11. 缺现成模式（新风格 / 动效 / 流程）时先按 references/upstream.md 去 Stringers 上游取参数与结构，再换成 --ui-* 令牌；不造新曲线 / 时长 / 圆角，不把上游源码或素材粘进交付。
12. 交付前自检并回复清单：grep 无裸 hex 与裸 px 颜色；一屏一个 .sc-btn-primary；所有 var 均有定义；动效只涉及 transform/opacity；亮/暗各渲染一次；运行 node scripts/audit.mjs <页面文件> 无 P0。

输出：完整可运行的单文件 HTML（内联引用 tokens.css 与 soft-card.css 的内容，不引入外部资源），不写解释性长文。
```

## 模板二：安卓端

安卓端默认是 **WebView 壳里的单文件页面**；需要原生页面时再走 Compose 分支。

```text
你正在为一个安卓 WebView 壳应用生成单文件页面（HTML + CSS + JS，全部内联，零外部请求）。动手前必须完整读取：
- SKILL.md、tokens.css、soft-card.css
- references/platforms.md（网页与安卓差异矩阵）
- references/android.md（壳配置清单、返回键约定、验收清单）

执行规则（WebView 壳页面）
1. 视觉与组件完全沿用网页端规则：只用 var(--ui-*) 与 .sc-*；不写 hex / rgb / hsl；一屏一个 .sc-btn-primary；卡片 28 圆角、无描边、间距 12；底栏 64 高且常驻。
2. <head> 必须包含：
   <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
   <meta name="color-scheme" content="light dark">
3. 安全区：页面顶部内容留 padding-top: env(safe-area-inset-top)；底栏 bottom: calc(14px + env(safe-area-inset-bottom))；内容区底部留 96px。不得把关键操作放在手势导航条上。
4. 返回键：实现全局 window.dsBack()，返回布尔值：弹层打开→关闭并还原焦点→true；二级页（.sc-subhead）→回上一级→true；一级页→false。破坏性确认弹层按返回等同取消。
5. 深色与大字：页面用 data-theme="dark" 或 @media (prefers-color-scheme: dark) 跟随系统，只换令牌不重写组件；大字用 html[data-bigfont]（由壳在系统字体缩放 ≥ 1.15 时设置），页面自身不按设备宽度改字号。
6. 键盘：输入框不使用 position: fixed；表单用正常文档流，壳会用 adjustResize 收缩视口中区域。
7. 手势：不做横向滑动翻页或切页签；页面无横向滚动；按压反馈用 :active 的 scale(.95) / .985；可点元素加 touch-action: manipulation。
8. 性能与离线：不加载外部字体、脚本、图片与接口；动画只用 transform / opacity 与令牌里的时长曲线；必须包含 prefers-reduced-motion: reduce 降级；localStorage 的键名加项目前缀。
9. 状态齐全：空 / 加载（骨架用 surface-muted 色块，不整页转圈）/ 错误（alert-soft + alert-ink，说明原因与下一步）/ 禁用（opacity .45）。错误不用原生 alert()。
10. 缺现成模式时先按 references/upstream.md 去 Stringers 上游取参数与结构，再换成 --ui-* 令牌；不造新曲线 / 时长 / 圆角，不把上游源码或素材粘进交付。
11. 交付前自检并回复清单：320px 宽无横向滚动；所有可点区域 ≥ 44×44（主要按钮 ≥ 48 高）；window.dsBack 三种状态逐一验证；node scripts/audit.mjs <页面文件> 无 P0；列出用到的令牌与未做项。

输出：完整可运行的单文件 HTML，不写解释性长文。

—— 仅当任务明确要求 Compose 原生页面时，改用以下规则 ——
1. 只使用 android/DSTheme.kt 的 dsColors()、DSType、DSSpace、DSRadius、DSMotion；不写 Color(0xFF...) 字面量、不写 dp 字面量（按钮用 `CircleShape`，圆角走 `DSRadius`）。
2. 页面用 Surface(color = c.bg)；卡片 RoundedCornerShape(DSRadius.lg)、c.surface、内部 16dp/20dp；主按钮高 48dp、CircleShape、c.primaryStrong 底 + c.onPrimary 字。
3. 底栏自绘胶囊（高 64dp、CircleShape），不用 Material NavigationBar 默认样式；弹层用 ModalBottomSheet（顶角 28.dp、c.surface、scrim = c.overlay）。
4. 动效 tween(DSMotion.xxx, easing = DSMotion.easeXxx)；时长只有 press/fast/base/slow/enter 五档，曲线只有 easeStandard/easeEmphasized/easeSpring 三条；"移除动画"开启时直接到终态；不做无限动画。
5. BackHandler 逐级返回；大字读 LocalDensity.fontScale ≥ 1.15 时字号 ×1.15，其余尺寸不变。
6. 交付前运行 node scripts/check-android.mjs，并列出用到的令牌。
```

## 常见失败与修正

| 失败现象 | 修正 |
|---|---|
| 出现紫黑渐变、彩色阴影、玻璃卡片 | 删除；背景回到 `--ui-bg`，卡片 `--ui-surface` + `--ui-shadow-card` |
| 主按钮用了 `--ui-primary` 配白字（3.35:1） | 改 `--ui-primary-strong` 底 + `--ui-on-primary` 字 |
| 卡片加 1px 描边或圆角 16 | 删除描边；圆角改 28（`--ui-radius-lg`） |
| 间距出现 10 / 14 / 18 | 改最近的 4px 网格令牌（12 / 16 / 20） |
| 动效写了 `transition: height` 或无限 `infinite` | 改 `transform` / `opacity`；删除循环动画 |
| 弹层点遮罩就能关闭破坏性确认 | 确认弹层点遮罩不关闭；只留取消按钮与返回键 |
| 安卓页面没写 `window.dsBack` | 按 `references/android.md › 返回键约定` 补三态判断 |
| 用 `setForceDark` 让深色变正常 | 关掉强制反色；页面用 `data-theme` 或 `prefers-color-scheme` 跟随 |
| 大字模式把整页放大、圆角间距跟着变 | 只放大 `--ui-fs-*`（`html[data-bigfont]`），圆角、间距、底栏高度不变 |
