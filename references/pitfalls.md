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
| 版本号散在 4 处，发版时漏改 | 无单一来源 | Vela UI 站点版本从 `package.json` 读取；本仓库 `constraints.json › version` 与 `DESIGN.md` 由 `check-constraints.mjs` 对齐 | 发版前跑全量门禁找漂移 |
| 文档引用了不存在的组件 / 文件 | 手写目录与实物脱节 | `check-refs.mjs` 校验路径与 `› 标题` 引用 | 写链接前先确认文件存在 |
| 同样的坑在下一个项目重演 | 经验只留在提交记录里 | 本文件 | 踩坑当轮就补一条，并尽量升级成门禁或清单项 |
