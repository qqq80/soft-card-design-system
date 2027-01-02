import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectHtml, inspectShell } from './check-backkey.mjs';

test('页面定义 window.dsBack 且返回 true / false 时无提示', () => {
  const html = `window.dsBack = function () {
    if (closeTopLightbox()) return true;
    if (closeOpenSheet()) return true;
    return false;
  };`;
  assert.deepEqual(inspectHtml(html), []);
});

test('页面用 function dsBack() 声明也算实现', () => {
  const html = `function dsBack(){ if (sheetOpen) { closeSheet(); return true; } return false; }`;
  assert.deepEqual(inspectHtml(html), []);
});

test('页面没有返回键入口时报 P0', () => {
  const f = inspectHtml('<html><body><div>app</div></body></html>');
  assert.ok(f.some((x) => x.level === 'P0' && x.rule === '返回键入口'));
});

test('页面自造返回接口名时报 P0', () => {
  const f = inspectHtml('window.__yuejiBack = function(){ return true; };');
  assert.ok(f.some((x) => x.level === 'P0' && x.rule === '返回键命名' && x.msg.includes('__yuejiBack')));
  assert.ok(f.some((x) => x.level === 'P0' && x.rule === '返回键入口'));
});

test('页面有 dsBack 但从不 return true 时提示 P1', () => {
  const f = inspectHtml('window.dsBack = function(){ return false; };');
  assert.ok(f.some((x) => x.level === 'P1' && x.rule === '返回键返回值'));
});

test('壳调用 dsBack、只消费 true、有就绪保护与 dsBackBridge 同步入口时无提示', () => {
  const java = `private var pageReady = false
  private inner class DsBackBridge {
    @JavascriptInterface
    fun sync() { web.post { syncBackEnabled() } }
  }
  override fun handleOnBackPressed() {
    web.evaluateJavascript("window.dsBack ? String(window.dsBack()) : 'pending'") { result ->
      if (result == "\\"true\\"") syncBackEnabled()
      else if (result == "\\"false\\"" && pageReady) finish()
    }
  }
  private fun syncBackEnabled() {
    backCallback.isEnabled = Boolean(window.dsCanGoBack && window.dsCanGoBack())
  }
  addJavascriptInterface(DsBackBridge(), "dsBackBridge")
  override fun onPageFinished(view: WebView?, url: String?) { pageReady = true; syncBackEnabled() }`;
  assert.deepEqual(inspectShell(java), []);
});

test('壳没调用 dsBack 时报 P0', () => {
  const java = 'public void onBackPressed() { finish(); }';
  assert.ok(inspectShell(java).some((x) => x.level === 'P0' && x.rule === '壳返回处理'));
});

test('壳调用自定义返回接口时报 P0', () => {
  const java = 'web.evaluateJavascript("window.qxBack ? String(window.qxBack()) : \'false\'", cb);';
  const f = inspectShell(java);
  assert.ok(f.some((x) => x.level === 'P0' && x.rule === '壳返回接口'));
  assert.ok(f.some((x) => x.level === 'P0' && x.rule === '壳返回处理'));
});

test('壳未由 dsCanGoBack 派生 isEnabled 时提示 P1', () => {
  const java = `private var pageReady = false
  private inner class DsBackBridge { @JavascriptInterface fun sync() { web.post { syncBackEnabled() } } }
  addJavascriptInterface(DsBackBridge(), "dsBackBridge")
  web.evaluateJavascript("window.dsBack ? String(window.dsBack()) : 'pending'", value -> {
    if ("\\"true\\"".equals(value)) syncBackEnabled();
    else if ("\\"false\\"".equals(value) && pageReady) finish();
  });
  private fun syncBackEnabled() {}`;
  assert.ok(inspectShell(java).some((x) => x.level === 'P1' && x.rule === '壳拦截态派生'));
});

test('壳未就绪时缺省返回 false 时报 P0 就绪哨兵', () => {
  const java = `private var pageReady = false
  private inner class DsBackBridge { @JavascriptInterface fun sync() { web.post { syncBackEnabled() } } }
  addJavascriptInterface(DsBackBridge(), "dsBackBridge")
  web.evaluateJavascript("window.dsBack ? String(window.dsBack()) : 'false'", value -> {
    if ("\\"true\\"".equals(value)) syncBackEnabled(); else if (pageReady) finish();
  });
  private fun syncBackEnabled() { syncBackEnabled() }`;
  assert.ok(inspectShell(java).some((x) => x.level === 'P0' && x.rule === '就绪哨兵'));
});

test('壳缺少 pending / pageReady 就绪保护时报 P0', () => {
  const java = `private inner class DsBackBridge { @JavascriptInterface fun sync() { web.post { syncBackEnabled() } } }
  addJavascriptInterface(DsBackBridge(), "dsBackBridge")
  web.evaluateJavascript("window.dsBack ? String(window.dsBack()) : 'pending'", value -> {
    if ("\\"true\\"".equals(value)) syncBackEnabled(); else finish();
  });
  private fun syncBackEnabled() { syncBackEnabled() }`;
  assert.ok(inspectShell(java).some((x) => x.level === 'P0' && x.rule === '就绪保护'));
});

test('壳只在 onPageFinished 同步、缺 dsBackBridge 时报 P0 拦截态同步时机', () => {
  const java = `private var pageReady = false
  web.evaluateJavascript("window.dsBack ? String(window.dsBack()) : 'pending'", value -> {
    if ("\\"true\\"".equals(value)) syncBackEnabled();
    else if ("\\"false\\"".equals(value) && pageReady) finish();
  });
  private fun syncBackEnabled() {}
  override fun onPageFinished(view: WebView?, url: String?) { pageReady = true; syncBackEnabled() }`;
  assert.ok(inspectShell(java).some((x) => x.level === 'P0' && x.rule === '拦截态同步时机'));
});

test('HTML 的 data-ds-layer 未在 DS_LAYERS 登记时报 P0', () => {
  const html = `<div data-ds-layer="sheet" class="sc-sheet"></div>
  window.DS_LAYERS = [];
  window.dsBack = function () { return false; };`;
  assert.ok(inspectHtml(html).some((x) => x.level === 'P0' && x.rule === '叠层漏登记' && x.msg.includes('sheet')));
});

test('DS_LAYERS 登记了 HTML 中不存在的叠层时报 P0', () => {
  const html = `window.DS_LAYERS = [{ id: 'ghost', isOpen: () => false, close: () => {} }];
  window.dsCanGoBack = () => false;
  window.dsBack = function () { return false; };`;
  assert.ok(inspectHtml(html).some((x) => x.level === 'P0' && x.rule === '幽灵叠层' && x.msg.includes('ghost')));
});

test('有可打开层但完全没登记时报 P0', () => {
  const html = `<div class="sc-sheet">内容</div>
  window.dsBack = function () { return false; };`;
  assert.ok(inspectHtml(html).some((x) => x.level === 'P0' && x.rule === '叠层无清单'));
});

test('DS_LAYERS 与 data-ds-layer 一一对应、派生 dsCanGoBack 且通知壳同步时无提示', () => {
  const html = `<div data-ds-layer="sheet" class="sc-sheet"></div>
  window.DS_LAYERS = [{ id: 'sheet', isOpen: () => true, close: () => {} }];
  window.dsCanGoBack = () => window.DS_LAYERS.some(l => l.isOpen());
  window.dsNotifyBack = () => { if (window.dsBackBridge) window.dsBackBridge.sync(); };
  window.dsBack = function () {
    for (var i = 0; i < window.DS_LAYERS.length; i++) {
      if (window.DS_LAYERS[i].isOpen()) { window.DS_LAYERS[i].close(); window.dsNotifyBack(); return true; }
    }
    return false;
  };`;
  assert.deepEqual(inspectHtml(html), []);
});

test('页面有 DS_LAYERS 但缺 window.dsNotifyBack 时报 P0', () => {
  const html = `<div data-ds-layer="sheet" class="sc-sheet"></div>
  window.DS_LAYERS = [{ id: 'sheet', isOpen: () => true, close: () => {} }];
  window.dsCanGoBack = () => window.DS_LAYERS.some(l => l.isOpen());
  window.dsBack = function () { return false; };`;
  assert.ok(inspectHtml(html).some((x) => x.level === 'P0' && x.rule === '拦截态通知'));
});
