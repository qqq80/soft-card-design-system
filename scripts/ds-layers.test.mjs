import test from 'node:test';
import assert from 'node:assert/strict';
import { extractDomLayers, extractDeclaredLayers, extractLayerManifest, hasOverlayFeature } from './ds-layers.mjs';

test('按出现顺序提取 data-ds-layer 并去重', () => {
  const html = '<div data-ds-layer="lightbox">…</div><div id="s" data-ds-layer=\'sheet\'>…</div><div data-ds-layer="lightbox"></div>';
  assert.deepEqual(extractDomLayers(html), ['lightbox', 'sheet']);
});

test('按清单顺序提取 DS_LAYERS 的对象项与字符串项，不被函数内字符串干扰', () => {
  const js = `window.DS_LAYERS = [
    { id: 'lightbox', isOpen: () => x === 'open', close: () => {} },
    { id: 'sheet', isOpen: () => tag('a', 'b'), close: closeSheet },
    'subpage'
  ];`;
  assert.deepEqual(extractDeclaredLayers(js), ['lightbox', 'sheet', 'subpage']);
});

test('忽略 <pre>/<code> 里的示例标记，不把文档示例当真实叠层', () => {
  const html = '<pre><code>&lt;div data-ds-layer="demo"&gt;</code></pre><div data-ds-layer="real"></div>';
  assert.deepEqual(extractDomLayers(html), ['real']);
});

test('交叉校验能同时找出漏登记与幽灵登记', () => {
  const html = '<div data-ds-layer="sheet"></div>';
  const js = 'window.DS_LAYERS = [{ id: "ghost", isOpen: () => false, close: () => {} }];';
  const m = extractLayerManifest(html + js);
  assert.deepEqual(m.missingInDeclared, ['sheet']);
  assert.deepEqual(m.missingInDom, ['ghost']);
});

test('hasOverlayFeature 只在真实 DOM 中识别可打开层', () => {
  assert.equal(hasOverlayFeature('<div class="sc-sheet"></div>'), true);
  assert.equal(hasOverlayFeature('<style>.sc-sheet{}</style><div>正文</div>'), false);
});
