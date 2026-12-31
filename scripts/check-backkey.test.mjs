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

test('壳调用 dsBack 并只消费 true 时无提示', () => {
  const java = `public void onBackPressed() {
    web.evaluateJavascript("window.dsBack ? String(window.dsBack()) : 'false'", value -> {
      if (!"\\"true\\"".equals(value)) finish();
    });
  }`;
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
