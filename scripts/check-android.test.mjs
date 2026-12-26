import test from 'node:test';
import assert from 'node:assert/strict';
import { run, kebab, objectBlock, toArgb } from './check-android.mjs';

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
