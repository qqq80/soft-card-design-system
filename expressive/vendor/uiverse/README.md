# Uiverse（MIT）· 纯 CSS 视觉片段

来源：[uiverse-io/galaxy](https://github.com/uiverse-io/galaxy)，许可 **MIT**（见 `LICENSE.txt`）。片段原样保留在嵌入页内，只加了外层居中、背景色与 `prefers-reduced-motion` 关闭动画；原作者与原始文件路径写在每个文件头部注释里，署名到 [Uiverse.io](https://uiverse.io/)。

| 文件 | 标题 | 原作者 | 原文件 | 适合 |
|---|---|---|---|---|
| `glass-join.html` | 玻璃拟态按钮 | Yaya12085 | `Buttons/Yaya12085_serious-snake-25.html` | 舞台主操作、浅色底高光 |
| `neon-join.html` | 霓虹加入按钮 | Mohammad-Rahme-576 | `Buttons/Mohammad-Rahme-576_spicy-grasshopper-17.html` | 暗场强转化 CTA |
| `prism-pill.html` | 棱镜胶囊按钮 | SelfMadeSystem | `Buttons/SelfMadeSystem_white-stingray-85.html` | 高光按钮、渐变胶囊 |
| `space-launch.html` | 发射按钮 | kennyotsu | `Buttons/kennyotsu_witty-bullfrog-54.html` | 一次性的提交 / 发布 |
| `golden-ticket.html` | 金色票券卡 | Galahhad | `Cards/Galahhad_breezy-insect-49.html` | 权益、入场券 |
| `glass-card.html` | 玻璃信息卡 | Smit-Prajapati | `Cards/Smit-Prajapati_smart-liger-5.html` | 权益 / 介绍卡 |
| `iso-card.html` | 等距立体卡 | kennyotsu | `Cards/kennyotsu_stupid-sloth-94.html` | 功能入口 |
| `droid-switch.html` | BB-8 拨动开关 | Galahhad | `Toggle-switches/Galahhad_silent-robin-40.html` | 演示彩蛋、一次性开启 |
| `theme-switch.html` | 日夜主题开关 | JkHuger | `Toggle-switches/JkHuger_itchy-turtle-45.html` | 深浅主题切换示意 |
| `radar-loader.html` | 轨道雷达加载 | Cksunandh | `loaders/Cksunandh_helpless-moose-39.html` | 加载态 |
| `gears-loader.html` | 咬合齿轮加载 | SanthoshSJ-Dev | `loaders/SanthoshSJ-Dev_big-parrot-60.html` | 加载态 |
| `mac-loader.html` | 笔记本加载 | VashonG | `loaders/VashonG_clever-bullfrog-59.html` | 同步 / 导出加载态 |
| `neon-search.html` | 霓虹搜索框 | marcelodolza | `Inputs/marcelodolza_grumpy-eel-20.html` | 检索、命令入口（暗场） |
| `cyber-login.html` | 赛博登录卡 | MijailVillegas | `Inputs/MijailVillegas_grumpy-horse-85.html` | 暗场登录 / 凭证演示 |

## 使用边界

- 这些是**外观片段**：没有 JS 状态机，交互只到 `:hover` / `:checked` / `:focus` 与纯 CSS 动画。需要拖拽、惯性、弹簧的交互请用 DawnUI 或夏夏的组件。
- 三个 loader 本身是循环动画，只用于加载态；不要当装饰常驻。更多使用规则见 `../README.md` 与 `../../../DESIGN-EXPRESSIVE.md`。
- 再分发时保留 `LICENSE.txt` 与文件内 `From Uiverse.io by …` 注释；建议同时保留作者名。
