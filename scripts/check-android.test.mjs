import test from 'node:test';
import assert from 'node:assert/strict';
import { run, kebab, objectBlock, toArgb } from './check-android.mjs';
import { loadTokensCss } from './check-tokens.mjs';

test('安卓令牌映射与 tokens.css 全部一致', () => {
  const checks = run();
  assert.ok(checks.length >= 6);
  assert.deepEqual(checks.filter((c) => !c.ok), []);
});

test('camel 名转 kebab 令牌名', () => {
  assert.equal(kebab('bgSoft'), 'bg-soft');
  assert.equal(kebab('ink2'), 'ink-2');
  assert.equal(kebab('primaryStrong'), 'primary-strong');
  assert.equal(kebab('heat0'), 'heat-0');
  assert.equal(kebab('onPrimary'), 'on-primary');
  assert.equal(kebab('fsDisplay'), 'fs-display');
  assert.equal(kebab('easeStandard'), 'ease-standard');
});

test('rgba 转 ARGB 八位十六进制', () => {
  assert.equal(toArgb('#FFFFFF'), '0xFFFFFFFF');
  assert.equal(toArgb('rgba(16,20,26,.38)'), '0x6110141A');
  assert.equal(toArgb('rgba(0,0,0,.55)'), '0x8C000000');
  assert.equal(toArgb('red'), null);
});

test('objectBlock 只取目标对象的块', () => {
  const src = 'object A { val x = 1 }\nobject B : I { val y = 2 }\nobject C { val z = 3 }';
  assert.equal(objectBlock(src, 'B').trim(), 'val y = 2');
  assert.equal(objectBlock(src, 'missing'), '');
});

test('动效令牌收敛为 3 条曲线与 5 档时长，DSType 覆盖 8 档字阶', () => {
  const { light } = loadTokensCss();
  const cur = Object.keys(light).filter((k) => k.startsWith('--ui-ease-'));
  const dur = Object.keys(light).filter((k) => k.startsWith('--ui-dur-'));
  const fs = Object.keys(light).filter((k) => k.startsWith('--ui-fs-'));
  assert.deepEqual(cur, ['--ui-ease-standard', '--ui-ease-emphasized', '--ui-ease-spring']);
  assert.deepEqual(dur, ['--ui-dur-press', '--ui-dur-fast', '--ui-dur-base', '--ui-dur-slow', '--ui-dur-enter']);
  assert.equal(fs.length, 8);
  assert.equal(kebab('easeEmphasized'), 'ease-emphasized');
  assert.equal(kebab('slow'), 'slow');
  assert.equal(kebab('page'), 'page');
  assert.equal(kebab('micro'), 'micro');
});
