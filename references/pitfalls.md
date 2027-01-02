# 踩坑录

两个下游项目（本规范 + [Vela UI](https://github.com/qqq80/vela-ui)）真实踩过的雷，按「雷 → 根因 → 已固化的条款 / 门禁 → 还没自动化时的自查」记。只收**跨项目可复用**的；纯组件库工程实现细节（Svelte 编译、WebGL 基线等）记录在 Vela UI 的 `CONTRIBUTING.md`。

**用法**：评审 / 新建 / 换肤前扫一眼对应层；改脚本或规范时，把新踩的雷补进表里，并尽量转成门禁，别只留故事。

## 规范层

| 雷 | 根因 | 已固化 | 自查 |
|---|---|---|---|
| 打包 app 后启动图标全是主色满铺底（曾全是翡翠绿） | 规范没有「启动图标」一节，AI 把「`primary` 做图形」泛化成「`primary` 铺满当底」 | `DESIGN.md › App Icon`（中性浅底 + `primary-strong` 单色图形）；`references/android.md › 启动图标`；`check-constraints.mjs` 校验 maskable 图形占比 60–70% | 出包 / PWA 前逐层对照配方；底色永远是 `--ui-bg` 系 |
| 强调色被一个默认值圈死，所有项目长一个样 | 协议写着「本仓库不入库预设文件」，货架是空的 | `presets/*.css` 7 套预校验预设 + `check-presets.mjs` 第 5 项 + `apply-preset.mjs` | 先用 `--list` 看气质表选，别硬套默认 |
| 换主色只改 `tokens.css`，其余副本漂移 | 同一组值在 4 处有副本：`tokens.css` / `index.html` 内联与 `#tokenCode` / `android/DSTheme.kt` / 文档颜色表 | `check-tokens` / `check-android` 全量一致性；`apply-preset.mjs` 同步写全部副本 | 改主色一律走 `apply-preset.mjs`，不手改 |
| 批量全局替换色值误伤「史实」与测试夹具 | README / CHANGELOG 的历史版本记录是史实；`contrast.test.mjs` 的旧色值是断言输入 | 无专门门禁（流程） | 全局替换只改「现行」文件；历史记录与测试夹具排除在外，并同步更新断言里的 RGB 期望 |
| 烘焙脚本整文件替换，把浅 / 深两套写成一个值 | 按全局正则替换，第二遍覆盖了第一遍 | `apply-preset.mjs` 改为按块作用域替换（`:root` / `[data-theme="dark"]` / `DSColorLight` / `DSColorDark`） | 烘焙后跑 `check-tokens` + `contrast`；`--reset` 必须回到逐字节一致 |
| 颜色对比度不够靠肉眼来回手调 | 没有自动求解工具 | `scripts/suggest-contrast.mjs` 给同色相最小步长的合规替代色 | 先算再写进 `tokens.css`；`constraints.json` 是阈值唯一声明处 |

## 令牌与主题层

| 雷 | 根因 | 已固化 | 自查 |
|---|---|---|---|
| 预设预览页的卡片按钮被预设 CSS 选中，自身变成深底、文字几乎不可见 | 按钮上写了 `data-preset="..."`，正好命中预设选择器 `[data-preset='x']`，按钮自己套了一整套令牌 | 无门禁（Vela UI `presets.html` 修复记录） | 控件自身的状态属性必须加命名空间（`data-color` / `data-pz-accent`），**不得与主题选择器 `data-preset` / `data-accent` / `data-theme` 同名** |
| 换主色后文档里的对比度比值还是旧的 | 比值文字是手写数字，不与令牌联动 | 无门禁（流程） | 改色后跑 `node scripts/contrast.mjs --json`，把比值文字逐处更新 |
| 12px 字号下界只写在文档里，改 CSS 时容易写 11px | 阈值散落在说明里，不参与校验 | `audit.mjs` P0；`constraints.json › typography.minFontPx` 与 `--ui-fs-caption` 由 `check-constraints.mjs` 对齐 | 12px 以下只有底栏标签 11px，且仅限该上下文 |

## 组件与动效层

| 雷 | 根因 | 已固化 | 自查 |
|---|---|---|---|
| 三端（React / Vue / Svelte）无障碍语义漂移 | Svelte 编译器 a11y 检查不接受某个 `role`，一删了之，另两端还在 | Vela UI `check.mjs` 三端 `aria-*` / `role` 集合一致性断言 | 修 a11y 报错时三端一起补，不要删掉已有语义 |
| 弹层 / 遮罩打开态的测试把后续点击全拦住，测试挂起近十分钟 | 遮罩 `position: fixed` 全屏覆盖 | Vela UI 测试约定 `open=false` 挂载并断言状态 | 测交互组件前确认没有处于遮挡态；弹层必须能在关闭态挂载 |
| 视觉基线测到的是动画中间态 | 入场错峰系数 × 项数超出截屏等待时长 | 无门禁（流程） | 基线前让动画收敛，或错峰系数压进可测窗口；接受 `prefers-reduced-motion` 静帧作为基线补充 |
| 装饰元素的冻结帧是空白 | 动画主体已飞出 `overflow: hidden` 容器 | 无门禁（流程） | 动效在任意截屏时刻都要有可见主体留在容器内 |
| 图标 / 装饰在无 emoji 字体的环境渲染成方框 | 依赖系统 emoji 字体 | `references/checklists.md › 反 AI 味底线` 已禁 emoji 当图标 | 图形用内联 SVG 或字母，不用 emoji |
| 网格子轨道 `min-content` 撑破视口（390px 横向滚动） | 子元素 min-content 把轨道顶宽 | Vela UI 区块加 `contain: inline-size` | 任何新布局都要过 320 / 390px 回归 |
| 无 GPU 环境的 WebGL 组件测试失败被当成代码问题排查 | 环境限制与实现缺陷混在一起 | 记为已知环境限制，交有 GPU 的 CI 复核 | 报失败时先看是否环境限制，不要当成通过或否定 |
| 跨框架模板语法互相照抄（Svelte 不支持 JSX 自闭合标签） | 三个框架模板语法不同 | 无门禁（编译期报错兜底） | 三端各自以编译通过为准 |

## 文档与协作层

| 雷 | 根因 | 已固化 | 自查 |
|---|---|---|---|
| README 越写越长越乱（版本流水、章节堆叠） | 把「历史」和「当前能力」混在 README | 版本流水迁入 `CHANGELOG.md`；README 只留当前版本与当前能力 | 新版本写 CHANGELOG；README 只加「当前怎么用」 |
| 版本号散在 4 处，发版时漏改 | 无单一来源 | `constraints.json › version` 与 `DESIGN.md` 由 `check-constraints.mjs` 对齐；`check-refs.mjs` 再核对三张主页面的 `<title>` / 版本徽标 / 页脚与 `SKILL.md` description 的最新版本 | 发版前跑全量门禁找漂移（v4.5 曾漏改 `presets.html` 与 `SKILL.md`） |
| 文档引用了不存在的组件 / 文件 | 手写目录与实物脱节 | `check-refs.mjs` 校验路径与 `› 标题` 引用 | 写链接前先确认文件存在 |
| 同样的坑在下一个项目重演 | 经验只留在提交记录里 | 本文件 | 踩坑当轮就补一条，并尽量升级成门禁或清单项 |

## 页面栈与层级结构层

来自过往 WebView 套壳项目与 AI 生成页面抽样（随机抽取器 / 市场魔方 0 个语义标题与 `<main>`，拾途 `h1 → h3` 跳级，鑫乐关心 3 个 `h1` 并跳到 `h4`，清心记 5 个 `h1` / 34 个 `h3`）：

| 雷 | 根因 | 已固化 | 自查 |
|---|---|---|---|
| 原生与前端页面栈不同步：前端还在子页 / 弹层，壳已经 `finish()` 或双击退出 | 原生按「是否首页」自建一套栈，与 `window.dsBack()` 的叠层顺序没有共同权威 | `references/android.md › 返回键约定` A1–A6：单一栈权威、固定起始目的地与深链祖先栈、栈卫生、叠层集中登记 `window.DS_LAYERS`、`backPending` 不得降级为退出、出栈即清状态；`check-backkey.mjs` 校验清单与壳侧 `dsCanGoBack()` 派生 | 每次新增浮层同时补 `data-ds-layer` + `DS_LAYERS` 项 + 逐层回归；深链直达子页先合成祖先栈；进程重建回固定起始页 |
| 改版把 `window.dsBack()` 删掉或改名（`__yuejiBack` / `qxBack` / `androidBack`），壳拿不到 `true` 直接退出 | 返回接口没有唯一命名契约 | `window.dsBack()` 唯一入口 + `check-backkey.mjs` P0 拦自定义接口名与壳未消费 `"true"` | 重写 HTML 时先搬 `DS_LAYERS` / `dsBack` / `dsCanGoBack` 再改业务，出包前带 `--shell` 跑静态检查 |
| AI 把「组件清单」当「页面结构」，几十个按钮、卡片、徽标无分组平铺成长卷 | 只约束了配色与单个组件，没有层级上限、分组单元与生成前大纲 | `DESIGN.md › 两级收纳与语义骨架` B1–B6 + Don't 33–35；`check-hierarchy.mjs` 校验语义骨架、活跃主按钮、层级深度与叠层清单交叉 | 生成页面先出 3–6 行层级大纲（一级分区 + 二级内容 / 浮层 + 返回链）；一级 2–5 个主题分区，查看 / 编辑 / 确认收进 `.sc-sheet` 或二级页 |
| 页面「看起来是柔卡配色」却过了视觉自查，但无 `<main>`、多 `<h1>`、`h1 → h3` 跳级 | 视觉令牌与语义骨架分离，旧 `audit.mjs` 只查颜色 / 字号 / 动效 | `check-hierarchy.mjs` 纳入 gate：活跃视图 `<h1>` ≠ 1、缺 `<main>`、标题跳级、`data-page-level >= 3`、活跃主按钮 > 1 均为 P0 | 多视图单文件应用把隐藏视图标 `hidden` / `aria-hidden="true"`，DOM 顺序与视觉顺序保持一致 |
| 壳与页面的初始化 / 导航时序竞态：脚本未就绪时 `dsBack` 缺省返回 `false` 直接退出；SPA 换页不触发 `onPageFinished`，壳的 `isEnabled` 停在旧值 | 把「页面加载完成」当成唯一同步时机，又把「函数不存在」等同于「在一级首页」 | `references/android.md › 返回键约定` A7：壳以 `pageReady` + `'pending'` 哨兵区分未就绪与首页，暴露 `dsBackBridge.sync()`；页面每次叠层 / 换页变化调 `window.dsNotifyBack()`；`check-backkey.mjs` 静态拦 3 条 P0，`check-backkey-runtime.mjs` 逐层断言同步桥被调用 | 改版时同步搬 `dsNotifyBack()` 与各叠层开关；新壳一律从 `android.md` 最小壳代码起改，别复用旧 `'false'` 缺省写法 |
| 视觉令牌与层级都对，但控件语义被剥空：`<div onclick>` 冒充按钮、图标按钮无 `aria-label`、弹层缺 `role="dialog"`、步进器 `aria-valuenow` 不同步 | AI 把 `.sc-*` 类名当成「无障碍已完成」，只核对配色 / 结构，不核对控件语义 | `DESIGN.md › 两级收纳与语义骨架` B6 + Don't 36；`scripts/check-semantics.mjs` 纳入 gate（5 项 P0 + 3 项 P1：语义化元素、role=button 可达性、图标按钮名、弹层角色与名、步进器数值、表单标签、自定义控件状态、焦点顺序） | 用原生 `<button>` / `<a href>`，弹层 `aria-labelledby` 指向标题；交付前跑 `check-semantics.mjs` 并用 TalkBack / VoiceOver 复核 |

## 工具链实战层

来自 [清心记](https://github.com/qqq80/qingxinji)（单文件 HTML + 独立 tokens CSS）上跑 `extract-design.mjs` → `audit.mjs --baseline` → `suggest-contrast.mjs` 的端到端验收（6 个源文件、483 处硬编码颜色、65 条提示 / 38 条 P0）。

| 雷 | 根因 | 已固化 | 自查 |
|---|---|---|---|
| `<meta name="theme-color" content="#F4F6F5">` 被审计报 P0 写死颜色，建议改成 `var()` | `meta` 的 `content` 不是 CSS 属性，浏览器根本不解析 CSS 变量；JS 动态切深浅时也只能写十六进制 | `audit.mjs` 跳过 `<meta name="theme-color">` 与 `meta[name="theme-color"]` 赋值行，保留其他颜色检测；补单测 | 遇到「颜色不能令牌化」的原生宿主属性（meta、manifest、Android XML），先确认宿主是否支持变量，别机械清零 |
| 长 `font-family` 变量被抽成 `"PingFang SC", "HarmonyOS` 半截字符串 | `extract-design.mjs` 曾对变量值硬切 60 字符，正好切在字体栈中间；值含 `|` 还会撑破 Markdown 表格 | 变量值上限提到 140 字符并标省略号，`row()` 转义 `|`；补单测 | 抽取草稿里看到引号不闭合或截断，先查长度上限，不要当成源码问题 |
| 图标内 11px 字形、业务 `setTimeout(…, 1000)` 被报 P1 | `audit.mjs` 是启发式：无法分辨「18px 圆圈里的 `?`」与正文小字，也无法分辨「动效时长」与「防抖 / 提醒定时」 | 无门禁（保持 P1 不阻断，避免误杀） | 只把 P0 当硬伤、P1 逐条人工复核；业务定时不要为了消警硬塞 `--ui-dur-*`，按 `references/motion.md` 区分动效与业务时钟 |
| 主色在浅底上对比度不够，靠肉眼调不准 | 清心记的高频灰绿 `#8EA79D` 在白底仅 2.57:1 | `suggest-contrast.mjs --fg "#8EA79D" --bg "#FFFFFF"` 给出同色相最小改动 `#607C71`（4.55:1） | 换肤 / 迁令牌前先按浅深两套背景各求一次，再写进令牌 |
| 单文件 HTML 与独立 design-tokens.css 双份维护，抽取结果混在一起 | 应用内嵌了一份令牌副本，设计系统目录另有一份；直接扫整仓会同时统计两份 | 无门禁（流程） | 先抽 `design-system/*.css` 得权威令牌，再抽主 HTML 查漂移；**基线按「规则 + 消息指纹」统计**，改一个色值会同时产生「新增 1 条 / 已消除 1 条」，属正常 |
