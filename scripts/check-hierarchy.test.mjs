import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectApp, inspectDoc, inspectFile } from './check-hierarchy.mjs';

const GOOD = `<main>
  <h1>今日</h1>
  <section aria-label="概览"><div class="sc-card"><h2>概览</h2></div></section>
  <section aria-label="设置"><div class="sc-card"><h2>设置</h2></div></section>
  <button class="sc-btn-primary" type="button">保存</button>
</main>`;

test('两级语义骨架合规页面无提示', () => {
  assert.deepEqual(inspectApp(GOOD), []);
});

test('活跃视图缺 <h1> 或多个 <h1> 报 P0，隐藏视图的 <h1> 不计', () => {
  const noH1 = '<main><h2>概览</h2></main>';
  assert.ok(inspectApp(noH1).some((f) => f.level === 'P0' && f.rule === '唯一 H1'));
  const twoH1 = '<main><h1>A</h1><h1>B</h1></main>';
  assert.ok(inspectApp(twoH1).some((f) => f.level === 'P0' && f.rule === '唯一 H1'));
  const hidden = '<main><h1>A</h1><section aria-hidden="true"><h1>隐藏视图</h1></section></main>';
  assert.deepEqual(inspectApp(hidden), []);
});

test('缺 <main> 与标题跳级报 P0', () => {
  const f = inspectApp('<h1>A</h1><h3>C</h3>');
  assert.ok(f.some((x) => x.rule === '主地标' && x.level === 'P0'));
  assert.ok(f.some((x) => x.rule === '标题跳级' && x.level === 'P0'));
});

test('主视图多个 .sc-btn-primary 报 P0，叠层内的主按钮不计', () => {
  const f = inspectApp('<main><h1>A</h1><button class="sc-btn-primary">1</button><button class="sc-btn-primary">2</button></main>');
  assert.ok(f.some((x) => x.rule === '主按钮数量' && x.level === 'P0'));
  const withSheet = `<main><h1>A</h1><button class="sc-btn-primary">1</button></main>
    <div role="dialog" aria-modal="true" data-ds-layer="sheet"><button class="sc-btn-primary">保存</button></div>
    window.DS_LAYERS = [{ id: 'sheet', isOpen: () => true, close: () => {} }];
    window.dsCanGoBack = () => window.DS_LAYERS.some(l => l.isOpen());`;
  assert.deepEqual(inspectApp(withSheet), []);
});

test('data-page-level >= 3 报 P0', () => {
  const f = inspectApp('<main data-page-level="3"><h1>A</h1></main>');
  assert.ok(f.some((x) => x.rule === '层级深度' && x.level === 'P0'));
});

test('一级卡片超过 5 张、卡片嵌套与无标题 section 报 P1', () => {
  const cards = Array.from({ length: 6 }, () => '<section class="sc-card"><p>条目</p></section>').join('');
  const f = inspectApp(`<main><h1>A</h1>${cards}</main>`);
  assert.ok(f.some((x) => x.rule === '一级分区数量' && x.level === 'P1'));
  assert.ok(f.some((x) => x.rule === '分区语义' && x.level === 'P1'));
  const nested = '<main><h1>A</h1><div class="sc-card"><div class="sc-card">内嵌</div></div></main>';
  assert.ok(inspectApp(nested).some((x) => x.rule === '卡片嵌套' && x.level === 'P1'));
});

test('catalog 模式豁免数量与平铺提示，但仍校验语义骨架', () => {
  const cards = Array.from({ length: 7 }, (_, i) => `<div class="sc-card"><p>${i}</p></div>`).join('');
  const f = inspectApp(`<main data-hierarchy-mode="catalog"><h1>组件目录</h1>${cards}</main>`);
  assert.deepEqual(f, []);
});

test('与 check-backkey 共用叠层清单：漏登记报 P0', () => {
  const html = `<main><h1>A</h1></main><div data-ds-layer="sheet" class="sc-sheet"></div>
    window.DS_LAYERS = [];`;
  assert.ok(inspectApp(html).some((x) => x.rule === '叠层漏登记' && x.level === 'P0'));
});

test('返回链第三层 level 3 报 P0', () => {
  const html = '<main data-page-level="2" data-ds-layer-level="3"><h1>A</h1></main>';
  assert.ok(inspectApp(html).some((x) => x.rule === '返回链深度' && x.level === 'P0'));
});

test('doc 模式只校验文档主标题，自动识别注释标记', () => {
  assert.deepEqual(inspectDoc('<h1>设计规范</h1><h2>章节</h2><h3>小节</h3>'), []);
  assert.ok(inspectDoc('<p>无标题</p>').some((x) => x.rule === '文档主标题'));
  assert.equal(inspectFile('<!-- ds-hierarchy: doc --><h1>规范站</h1><div>多章节</div>').length, 0);
});

test('<pre>/<code> 中的标题示例不参与应用页语义判定', () => {
  const html = '<main><h1>A</h1><pre><code>&lt;h1&gt;示例&lt;/h1&gt;&lt;h3&gt;跳级示例&lt;/h3&gt;</code></pre></main>';
  assert.deepEqual(inspectApp(html), []);
});
