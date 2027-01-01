import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from './audit.mjs';

test('audit 捕捉裸写 setTimeout 毫秒数与混用 rAF / performance.now', () => {
  const code = `
    .x { transition: opacity .2s ease; }
    setTimeout(close, 320);
    requestAnimationFrame(function (ts) { const t = (performance.now() - start) / 400; });
  `;
  const hits = analyze(code, 'demo.html');
  assert.ok(hits.some((h) => h.rule === 'JS 计时跟令牌' && h.level === 'P1'));
  assert.ok(hits.some((h) => h.rule === '动效时钟' && h.level === 'P1'));
  assert.ok(hits.some((h) => h.rule === '减弱动态' && h.level === 'P0'));
});

test('audit 对令牌化写法与单一时钟不报计时类提示', () => {
  const code = `
    .x { transition: opacity var(--ui-dur-fast) var(--ui-ease-standard); }
    @media (prefers-reduced-motion: reduce) { .x { transition-duration: 1ms; } }
    const dur = tokenMs('--ui-dur-fast');
    setTimeout(close, dur);
    function tick(now) { const t = (now - start) / dur; requestAnimationFrame(tick); }
  `;
  const hits = analyze(code, 'demo.html');
  assert.deepEqual(hits.filter((h) => h.rule === 'JS 计时跟令牌' || h.rule === '动效时钟'), []);
  assert.deepEqual(hits.filter((h) => h.level === 'P0'), []);
});
