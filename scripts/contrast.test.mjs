import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { contrast, parseColor, parseTokens, check, PAIRS } from './contrast.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tokens = parseTokens(readFileSync(path.join(ROOT, 'tokens.css'), 'utf8'));

test('黑白对比度为 21', () => {
  assert.ok(Math.abs(contrast('#000000', '#FFFFFF') - 21) < 1e-9);
});

test('同色对比度为 1', () => {
  assert.equal(contrast('#187654', '#187654'), 1);
});

test('解析 #rgb 与 #rrggbb', () => {
  assert.deepEqual(parseColor('#abc'), { r: 170, g: 187, b: 204 });
  assert.deepEqual(parseColor('#187654'), { r: 24, g: 118, b: 84 });
});

test('不识别颜色会抛错', () => {
  assert.throws(() => parseColor('rgb(1,2,3)'));
  assert.throws(() => parseColor('red'));
});

test('tokens.css 可解析出浅色与深色全部配对令牌', () => {
  for (const theme of ['light', 'dark']) {
    assert.ok(Object.keys(tokens[theme]).length > 15, `${theme} 令牌过少`);
  }
  assert.equal(tokens.light['--ui-primary-strong'], '#187654');
  assert.equal(tokens.dark['--ui-primary'], '#4FC495');
});

test('当前 tokens.css 的全部配对通过', () => {
  const results = check(tokens);
  assert.equal(results.length, PAIRS.length * 2);
  const failed = results.filter((r) => !r.ok);
  assert.deepEqual(failed, []);
  assert.equal(PAIRS.length, 27);
});

test('把 primary-strong 改回旧值会被抓到', () => {
  const mutated = { light: { ...tokens.light, '--ui-primary-strong': '#1F8A64' }, dark: tokens.dark };
  const failed = check(mutated).filter((r) => r.theme === 'light' && !r.ok);
  assert.ok(failed.length > 0, '旧主色应导致失败');
  assert.ok(failed.some((r) => r.fgKey === '--ui-on-primary' && r.bgKey === '--ui-primary-strong'));
});
