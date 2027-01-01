import test from 'node:test';
import assert from 'node:assert/strict';
import { run, scan, files } from './check-css.mjs';

test('仓库样式与示例页无绕过令牌的字面量', () => {
  const checks = run();
  assert.equal(checks.length, files().length);
  assert.deepEqual(checks.filter((c) => !c.ok), []);
});

test('字面量圆角 / 字号 / 间距会被拦截', () => {
  const hits = scan('.a{border-radius:24px;font-size:13px;padding:18px 20px;margin:6px 0;gap:10px}');
  assert.equal(hits.length, 5);
  assert.ok(hits.some((h) => h.startsWith('border-radius')));
  assert.ok(hits.some((h) => h.startsWith('font-size')));
  assert.ok(hits.some((h) => h.startsWith('padding')));
  assert.ok(hits.some((h) => h.startsWith('margin')));
  assert.ok(hits.some((h) => h.startsWith('gap')));
});

test('令牌引用与白名单值不会被拦截', () => {
  const hits = scan(
    '.a{border-radius:var(--ui-radius-full);font-size:var(--ui-fs-sm);padding:0 var(--ui-space-12);margin:0 auto;gap:0;' +
      'width:42px;height:24px;min-height:48px;top:calc(50% - 23px)}' +
      '.b{border-radius:50%}.c{border-radius:inherit;padding:calc(var(--ui-space-40) * 2 + var(--ui-space-16))}'
  );
  assert.deepEqual(hits, []);
});

test('写死颜色会被拦截', () => {
  const hits = scan('.a{color:#2A5D8F;background:rgba(16,20,26,.38);border-color:hsl(0 0% 0%)}');
  assert.equal(hits.length, 3);
  assert.ok(hits.every((h) => h.startsWith('color')));
});

test('动效字面量时长 / 曲线会被拦截', () => {
  const hits = scan('.a{transition:transform .3s cubic-bezier(.34,1.56,.64,1)}.b{animation:pop 400ms ease}');
  assert.equal(hits.length, 2);
  assert.ok(hits.every((h) => h.startsWith('motion')));
  const ok = scan('.a{transition:transform var(--ui-dur-base) var(--ui-ease-spring),color var(--ui-dur-fast)}');
  assert.deepEqual(ok, []);
});

test('裸写缓动关键字 ease / linear 会被拦截', () => {
  const hits = scan('.a{transition:background var(--ui-dur-base) ease}.b{transition:color var(--ui-dur-fast) linear}');
  assert.equal(hits.length, 2);
  assert.ok(hits.every((h) => h.startsWith('easing')));
  assert.equal(scan('.a{transition:background var(--ui-dur-fast) var(--ui-ease-standard)}').length, 0);
});

test('延迟只放行 45ms 错峰步进', () => {
  assert.equal(scan('.a{transition-delay:calc(var(--i) * 45ms)}').length, 0);
  const hits = scan('.a{animation-delay:.09s}.b{transition-delay:120ms}');
  assert.equal(hits.length, 2);
  assert.ok(hits.every((h) => h.startsWith('delay')));
});

test('z-index 只允许层级令牌', () => {
  assert.equal(scan('.a{z-index:9999}').length, 1);
  assert.equal(scan('.a{z-index:var(--ui-z-overlay)}').length, 0);
});

test('HTML 内联样式同样被检查，script 内文本忽略', () => {
  const html = '<style>.a{gap:8px}</style><div style="padding:14px"></div><script>var x="gap: 8px"</script>';
  const hits = scan(html, { html: true });
  assert.equal(hits.length, 2);
});
