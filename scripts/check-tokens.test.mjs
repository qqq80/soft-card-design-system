import test from 'node:test';
import assert from 'node:assert/strict';
import { run, loadTokensCss, loadIndexTokens } from './check-tokens.mjs';
import { readFileSync } from 'node:fs';

test('仓库当前令牌检查全部通过', () => {
  const checks = run();
  assert.ok(checks.length >= 10);
  assert.deepEqual(checks.filter((c) => !c.ok), []);
});

test('tokens.css 含 77 条令牌', () => {
  const { light, dark, bigfont } = loadTokensCss();
  assert.equal(Object.keys(light).length, 77);
  assert.equal(Object.keys(dark).length, 34);
  assert.equal(light['--ui-ease-standard'], 'cubic-bezier(.2,.8,.2,1)');
  assert.equal(light['--ui-overlay'], 'rgba(16,20,26,.38)');
  assert.equal(light['--ui-z-toast'], '60');
  assert.equal(Object.keys(bigfont).length, 6);
  assert.equal(light['--ui-knob'], '#FFFFFF');
});

test('#tokenCode 与 tokens.css 键集合相同', () => {
  const a = loadTokensCss();
  const b = loadIndexTokens(readFileSync(new URL('../index.html', import.meta.url), 'utf8'));
  assert.deepEqual(Object.keys(a.light).sort(), Object.keys(b.code.light).sort());
  assert.deepEqual(Object.keys(a.dark).sort(), Object.keys(b.code.dark).sort());
  assert.deepEqual(Object.keys(a.bigfont).sort(), Object.keys(b.code.bigfont).sort());
});
