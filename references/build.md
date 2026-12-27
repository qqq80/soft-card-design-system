# 新建页面

把规范落到一个新页面 / 新项目的步骤。目标：不发明新数值，组件直接来自 `soft-card.css`，示例参考 `examples/example.html`。缺现成的风格、动效或流程：先按 `references/upstream.md` 去 Stringers 上游取，只抽参数与结构、换成 `--ui-*` 令牌；不造轮子，也不把上游资产复制进项目。

## 1. 接入文件

```html
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="soft-card.css">
```

- `tokens.css` 必须在 `soft-card.css` 之前；容器加 `.sc`，整页用 `.sc sc-page`。
- 单文件交付时，把两个文件内容按「tokens → 组件 → 页面样式」顺序粘进一个 `<style>`，不要改成内联 style。
- 换主色只改 `tokens.css` 里的 5 个值（见 `references/tokens.md › 换主色的算法`），改完立刻跑对比度脚本。

## 2. 最小骨架

```html
<body class="sc sc-page">
  <main class="sc-wrap">
    <header class="sc-head">
      <h1>页面名</h1>
      <p>副标题 / 日期 / 状态</p>
    </header>

    <section class="sc-card">
      <b>卡片标题</b>
      <p>一句说明</p>
      <!-- 内容 -->
    </section>
  </main>

  <nav class="sc-tabbar" id="tabbar" aria-label="主导航">
    <span class="sc-tab-ind" aria-hidden="true"></span>
    <button class="active" type="button" aria-current="page">…</button>
    <!-- 3–5 个页签 -->
  </nav>
</body>
```

底栏固定定位的外壳与指示器脚本照抄 `examples/example.html`；`soft-card.css` 只提供外观，不预设 `position: fixed`，外壳由页面决定。

## 3. 页面清单

开始写之前先回答，写进代码注释或交付说明：

1. 这一屏要解决的一个主要操作是什么？（对应唯一的 `.sc-btn-primary`）
2. 有哪几种状态：默认 / 空 / 加载 / 错误 / 选中？
3. 是否需要二级页或弹层？返回路径是什么？
4. 是否需要主题切换（跟随系统 / 手动）和大字开关？默认值是什么？
5. 内容在 320px 和 200% 缩放下会怎么换行或省略？

## 4. 组件选用顺序

优先复用 `soft-card.css` 的类，不要重写外观：

| 需求 | 用什么 |
|---|---|
| 主要 / 次要 / 危险操作 | `.sc-btn-primary` / `.sc-btn-ghost` / `.sc-btn-warn` |
| 筛选、多选 | `.sc-chip`（`.on` 表示选中） |
| 状态标识 | `.sc-badge`（`.gold` / `.warn` 变体） |
| 告知 + 一个动作 | `.sc-banner` |
| 2–4 项切换 | `.sc-seg` |
| 二态设置 | `.sc-switch`（`role="switch"` + `aria-checked`） |
| 输入 | `.sc-input`（有可见标签或 `aria-label`） |
| 数量 / 数字微调 | `.sc-stepper`（`role="group"` + `role="spinbutton"`，到上下限禁用按钮，失焦夹紧） |
| 设置项 / 菜单 | `.sc-list` + `.sc-row` |
| 二级页面 | `.sc-subhead` + `.sc-back`，内容用 `.sc-card` |
| 新建 / 确认 | `.sc-sheet`，从底部滑入 |
| 主导航 | `.sc-tabbar`，常驻不收缩 |
| 滚动回顶 | `.sc-toppill`，过 120px 再出现 |

需要的新组件不在表里：先查 `references/upstream.md` 去 Stringers 上游找现成模式（风格卡 / 100 个动效 / 流程卡），再按本系统令牌与四档圆角拼；仍没有才新建，并在交付说明里标注「新增组件，建议回流规范」。

## 5. 交互必须补齐

- 底栏：点页签切换 `.active`、移动 `.sc-tab-ind`、更新 `aria-current`；再点当前页签回到顶部。
- 弹层：打开移焦、`Esc` / 遮罩关闭、关闭还原焦点。
- 主题：`document.documentElement.dataset.theme = 'dark' | 'light'`；大字：`dataset.bigfont`。
- 页面切换：按页签顺序水平移动 24px + 淡化（`0.30s`），**不要重播卡片入场**。
- 减弱动态：无需额外 JS，`soft-card.css` 已内置媒体查询；自定义动画也要挂进同一规则。

## 6. 交付前自检

```bash
node scripts/contrast.mjs tokens.css      # 配色对比度（改过主色必跑）
node scripts/audit.mjs <你的 css / html>  # 硬编码颜色、小字号、减弱动态提示
node scripts/check-tokens.mjs             # 改过本仓库时必跑
```

对照 `references/checklists.md` 的清单逐项勾选，并确认：

- 六种组合（浅 / 深 × 标准 / 大字 × 320px）无横向滚动；
- 没有任何写死颜色；所有文字能追溯到 `var(--ui-*)`；
- 一屏只有一个 `.sc-btn-primary`；底栏滚动时不收缩不隐藏。

## 7. 交付说明应包含

- 用了哪些文件、哪套主色（默认或自定义色值 + 对比度结果）；
- 新增的组件或对规范的偏离（若有）；
- 已知未做的状态与主题。

## 重新设计已有页面（改进模式）

1. 先按 `references/review.md` 评一遍，取得 P0 / P1 清单；
2. 先修 P0（对比度、热区、焦点、减弱动态），再修 P1（令牌化、圆角、底栏）；
3. 最后做 P2 打磨；每轮改动后跑一遍脚本与六种组合检查；
4. 保留原有业务语义与数据流，只改视觉与交互层；不改存储键、不删功能。
