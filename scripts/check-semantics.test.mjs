import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectSemantics } from './check-semantics.mjs';

test('语义完整的按钮、弹层、步进器与表单无提示', () => {
  const html = `<main>
    <label for="note">备注</label><input id="note" type="text">
    <button type="button" aria-label="关闭"><svg aria-hidden="true"></svg></button>
    <div class="sc-stepper" role="group" aria-label="生成数量">
      <button type="button" aria-label="减少数量">−</button>
      <input type="text" role="spinbutton" aria-label="生成数量" aria-valuemin="1" aria-valuemax="20" aria-valuenow="5">
    </div>
  </main>
  <div role="dialog" aria-modal="true" aria-labelledby="t" data-ds-layer="sheet"><h2 id="t">详情</h2></div>
  <script>
    document.getElementById('note').setAttribute('aria-valuenow', '5');
  </script>`;
  assert.deepEqual(inspectSemantics(html), []);
});

test('div 直接绑 onclick 报 P0 语义化交互元素', () => {
  const html = `<div onclick="open()">点我</div>`;
  assert.ok(inspectSemantics(html).some((f) => f.level === 'P0' && f.rule === '语义化交互元素'));
});

test('JS 给非原生元素绑 .onclick 报 P0', () => {
  const html = `<div id="card">点我</div><script>document.getElementById('card').onclick = open;</script>`;
  assert.ok(inspectSemantics(html).some((f) => f.level === 'P0' && f.rule === '语义化交互元素'));
});

test('无 href 的伪链接报 P0', () => {
  const html = `<a onclick="go()">详情</a>`;
  assert.ok(inspectSemantics(html).some((f) => f.level === 'P0' && f.rule === '语义化交互元素'));
});

test('role="button" 缺键盘可达报 P0', () => {
  const html = `<span role="button" tabindex="0">确认</span>`;
  assert.ok(inspectSemantics(html).some((f) => f.level === 'P0' && f.rule === 'role=button 可达性'));
});

test('无可见文本的图标按钮缺 aria-label 报 P0', () => {
  const html = `<button type="button"><svg aria-hidden="true"></svg></button>`;
  assert.ok(inspectSemantics(html).some((f) => f.level === 'P0' && f.rule === '图标按钮可访问名'));
});

test('弹层缺可访问名或缺 role="dialog" 报 P0', () => {
  const a = inspectSemantics(`<div role="dialog" aria-modal="true" data-ds-layer="sheet"><p>内容</p></div>`);
  assert.ok(a.some((f) => f.level === 'P0' && f.rule === '弹层可访问名'));
  const b = inspectSemantics(`<div aria-modal="true" aria-label="设置" data-ds-layer="sheet"><p>内容</p></div>`);
  assert.ok(b.some((f) => f.level === 'P0' && f.rule === '弹层角色'));
});

test('步进器缺 aria-valuenow / min / max 报 P0', () => {
  const html = `<div class="sc-stepper" role="group" aria-label="数量">
    <input type="text" role="spinbutton" aria-label="数量" value="5">
  </div>`;
  assert.ok(inspectSemantics(html).some((f) => f.level === 'P0' && f.rule === '步进器语义'));
});

test('步进器未动态同步 aria-valuenow 报 P1', () => {
  const html = `<div class="sc-stepper" role="group" aria-label="数量">
    <input type="text" role="spinbutton" aria-label="数量" aria-valuemin="1" aria-valuemax="20" aria-valuenow="5">
  </div>`;
  assert.ok(inspectSemantics(html).some((f) => f.level === 'P1' && f.rule === '步进器数值同步'));
});

test('只有 placeholder 的输入报 P1 表单控件标签', () => {
  const html = `<input type="text" placeholder="写一点备注…">`;
  assert.ok(inspectSemantics(html).some((f) => f.level === 'P1' && f.rule === '表单控件标签'));
});

test('tab / switch 缺状态与正数 tabindex 报 P1', () => {
  const html = `<div role="tablist">
    <button type="button" role="tab" tabindex="2">日</button>
    <button type="button" role="switch" aria-label="提醒">开关</button>
  </div>`;
  const f = inspectSemantics(html);
  assert.ok(f.some((x) => x.rule === '自定义控件状态' && x.msg.includes('aria-selected')));
  assert.ok(f.some((x) => x.rule === '自定义控件状态' && x.msg.includes('aria-checked')));
  assert.ok(f.some((x) => x.rule === '焦点顺序'));
});

test('aria-hidden="true" 落在可聚焦按钮上报 P1', () => {
  const html = `<button type="button" aria-hidden="true">隐藏</button>`;
  assert.ok(inspectSemantics(html).some((f) => f.level === 'P1' && f.rule === '语义树冲突'));
});
