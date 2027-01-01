import test from 'node:test';
import assert from 'node:assert/strict';
import { run } from './check-presets.mjs';
import { loadTokensCss } from './check-tokens.mjs';

test('预设层协议门禁全部通过', () => {
  const checks = run();
  assert.equal(checks.length, 4);
  assert.deepEqual(checks.filter((c) => !c.ok), []);
});

test('时长档严格递增且曲线为 3 条', () => {
  const { light } = loadTokensCss();
  const keys = ['--ui-dur-press', '--ui-dur-fast', '--ui-dur-base', '--ui-dur-slow', '--ui-dur-enter'];
  const durs = keys.map((k) => parseFloat(light[k]));
  for (let i = 1; i < durs.length; i++) assert.ok(durs[i] > durs[i - 1]);
  assert.equal(Object.keys(light).filter((k) => k.startsWith('--ui-ease-')).length, 3);
});
