import test from 'node:test';
import assert from 'node:assert/strict';
import { contrast, parseColor } from './contrast.mjs';
import { suggest, rgbToHsl, hslToRgb, toHex } from './suggest-contrast.mjs';

test('已达标时不做任何建议', () => {
  const r = suggest('#2A5D8F', '#FFFFFF', 4.5);
  assert.equal(r.ok, true);
  assert.equal(r.suggestion, null);
  assert.ok(r.ratio >= 4.5);
});

test('不达标时给出最小步长的合规替代色，且保持色相附近', () => {
  const r = suggest('#7FA9D1', '#FFFFFF', 4.5);
  assert.equal(r.ok, false);
  assert.ok(r.suggestion, '应该有建议色');
  assert.ok(contrast(r.suggestion, '#FFFFFF') >= 4.5 - 1e-9);
  // 建议色确实比原色更深（白底需加深）
  assert.equal(r.direction, 'darker');
  assert.ok(r.deltaL < 0);
  // 相邻一步（步长 0.005）就不达标的边界：再浅 0.005 应当不达标
  const hsl = rgbToHsl(parseColor(r.suggestion));
  const lighter = toHex(hslToRgb({ ...hsl, l: Math.min(1, hsl.l + 0.004) }));
  assert.ok(contrast(lighter, '#FFFFFF') < 4.5 + 1e-9, '应是最小改动');
});

test('深底上的浅色文字向亮处修正', () => {
  const r = suggest('#2A3B4D', '#0F1210', 4.5);
  if (!r.ok) {
    assert.ok(r.suggestion);
    assert.equal(r.direction, 'lighter');
    assert.ok(contrast(r.suggestion, '#0F1210') >= 4.5 - 1e-9);
  }
});

test('HSL 往返不丢精度（整数 RGB 级别）', () => {
  for (const hex of ['#000000', '#FFFFFF', '#2A5D8F', '#7FA9D1', '#E3EDF6', '#C4643C']) {
    const back = toHex(hslToRgb(rgbToHsl(parseColor(hex))));
    const a = parseColor(hex);
    const b = parseColor(back);
    assert.ok(Math.abs(a.r - b.r) <= 1 && Math.abs(a.g - b.g) <= 1 && Math.abs(a.b - b.b) <= 1, hex + ' → ' + back);
  }
});
