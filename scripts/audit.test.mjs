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

test('audit 不把 meta theme-color 的颜色字面量当成写死颜色误报', () => {
  const code = `<meta name="theme-color" content="#F4F6F5">
<script>const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', '#0F1210');</script>
<style>.x { color: #ff0000; }</style>`;
  const hits = analyze(code, 'demo.html').filter((h) => h.rule === '写死颜色');
  assert.equal(hits.length, 1);
  assert.match(hits[0].msg, /#ff0000/);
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

test('基线对比：同指纹不重复报，新增才计入 fresh，并统计已消除', async () => {
  const { countByFingerprint, diffBaseline } = await import('./audit.mjs');
  const before = analyze('.a { color: #ff0000; }\n.b { font-size: 10px; }', 'a.css');
  const counts = countByFingerprint(before);
  const baseline = { generatedAt: 'x', counts };
  // 原样重跑：没有新增
  const same = diffBaseline(before, baseline);
  assert.equal(same.fresh.length, 0);
  assert.equal(same.baselined, before.length);
  // 新增一处写死颜色：多出一条 fresh
  const after = analyze('.a { color: #ff0000; }\n.c { background: #00ff00; }', 'b.css');
  const diff = diffBaseline(after, baseline);
  assert.ok(diff.fresh.length >= 1);
  assert.ok(diff.resolved >= 1, '旧的 10px 字号问题消失应计入已消除');
});

test('audit CLI：--write-baseline 后 --baseline 让存量不再失败', async () => {
  const { execFileSync } = await import('node:child_process');
  const { mkdtempSync, writeFileSync, readFileSync } = await import('node:fs');
  const os = await import('node:os');
  const path = await import('node:path');
  const dir = mkdtempSync(path.join(os.tmpdir(), 'sc-audit-'));
  const page = path.join(dir, 'page.html');
  const base = path.join(dir, 'baseline.json');
  writeFileSync(page, '.a { color: #ff0000; }');
  const cli = new URL('./audit.mjs', import.meta.url).pathname;
  execFileSync(process.execPath, [cli, page, '--write-baseline', base]);
  const saved = JSON.parse(readFileSync(base, 'utf8'));
  assert.ok(Object.keys(saved.counts).length >= 1);
  // 基线内不再失败
  const out = execFileSync(process.execPath, [cli, page, '--baseline', base], { encoding: 'utf8' });
  assert.match(out, /新增 0 条/);
});
