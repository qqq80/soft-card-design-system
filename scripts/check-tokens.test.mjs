import test from 'node:test';
import assert from 'node:assert/strict';
import { run, loadTokensCss, loadIndexTokens } from './check-tokens.mjs';
import { readFileSync } from 'node:fs';

test('仓库当前令牌检查全部通过', () => {
  const checks = run();
  assert.ok(checks.length >= 10);
  assert.deepEqual(checks.filter((c) => !c.ok), []);
});

test('tokens.css 含 74 条令牌（动效收敛为 3 曲线 + 5 时长）', () => {
  const { light, dark, bigfont } = loadTokensCss();
  assert.equal(Object.keys(light).length, 74);
  assert.equal(Object.keys(dark).length, 34);
  assert.equal(light['--ui-ease-standard'], 'cubic-bezier(0,0,0,1)');
  assert.equal(light['--ui-ease-emphasized'], 'cubic-bezier(.05,.7,.1,1)');
  assert.equal(light['--ui-ease-spring'], 'cubic-bezier(.5,.75,.75,1.25)');
  assert.equal(light['--ui-dur-fast'], '.2s');
  assert.equal(light['--ui-dur-slow'], '.4s');
  assert.equal(Object.keys(light).filter((k) => k.startsWith('--ui-ease-')).length, 3);
  assert.equal(Object.keys(light).filter((k) => k.startsWith('--ui-dur-')).length, 5);
  assert.equal(light['--ui-fs-page'], '23px');
  assert.equal(light['--ui-fs-micro'], '11px');
  assert.equal(light['--ui-overlay'], 'rgba(16,20,26,.38)');
  assert.equal(light['--ui-z-toast'], '60');
  assert.equal(Object.keys(bigfont).length, 8);
  assert.equal(bigfont['--ui-fs-page'], '26px');
  assert.equal(light['--ui-knob'], '#FFFFFF');
});

test('#tokenCode 与 tokens.css 键集合相同', () => {
  const a = loadTokensCss();
  const b = loadIndexTokens(readFileSync(new URL('../index.html', import.meta.url), 'utf8'));
  assert.deepEqual(Object.keys(a.light).sort(), Object.keys(b.code.light).sort());
  assert.deepEqual(Object.keys(a.dark).sort(), Object.keys(b.code.dark).sort());
  assert.deepEqual(Object.keys(a.bigfont).sort(), Object.keys(b.code.bigfont).sort());
});
