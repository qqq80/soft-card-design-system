#!/usr/bin/env node
/**
 * suggest-contrast.mjs — 对比度不达标时，求「最小改动」的合规替代色（零依赖）。
 *
 * 用法：
 *   node scripts/suggest-contrast.mjs --fg "#7FA9D1" --bg "#FFFFFF" [--min 4.5]
 *   node scripts/suggest-contrast.mjs --fg "#7FA9D1" --bg "#FFFFFF" --json
 *
 * 做法：保持色相与饱和度，只在 HSL 明度轴上向黑 / 白两个方向搜索，取跨过下限的最小步长；
 * 返回 hex 之后会重新计算一遍对比度（四舍五入到 hex 可能有微小误差，不达标就继续往深处找）。
 * 默认下限读 constraints.json › contrast.text。
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseColor, contrast } from './contrast.mjs';
import { CONSTRAINTS } from './constraints.mjs';

export function rgbToHsl({ r, g, b }) {
  const rr = r / 255;
  const gg = g / 255;
  const bb = b / 255;
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  const d = max - min;
  if (d !== 0) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rr) h = ((gg - bb) / d + (gg < bb ? 6 : 0)) / 6;
    else if (max === gg) h = ((bb - rr) / d + 2) / 6;
    else h = ((rr - gg) / d + 4) / 6;
  }
  return { h: h * 360, s, l };
}

export function hslToRgb({ h, s, l }) {
  const hh = ((h % 360) + 360) % 360 / 360;
  if (s === 0) {
    const v = Math.round(l * 255);
    return { r: v, g: v, b: v };
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue = (t) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  return {
    r: Math.round(hue(hh + 1 / 3) * 255),
    g: Math.round(hue(hh) * 255),
    b: Math.round(hue(hh - 1 / 3) * 255),
  };
}

export function toHex({ r, g, b }) {
  return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
}

/**
 * 给 foreground 在 background 上找一个最小的明度调整，使对比度 ≥ min。
 * 返回 { ok, ratio, suggestion, ratioAfter, deltaL, direction }；已达标时 suggestion 为 null。
 */
export function suggest(fg, bg, min = CONSTRAINTS.contrast.text) {
  const ratio = contrast(fg, bg);
  if (ratio + 1e-9 >= min) return { ok: true, ratio, suggestion: null, ratioAfter: ratio, deltaL: 0, direction: null };

  const { h, s, l } = rgbToHsl(parseColor(fg));
  let best = null;
  for (const direction of [-1, 1]) {
    for (let step = 1; step <= 200; step += 1) {
      const nl = Math.round((l + direction * step * 0.005) * 1000) / 1000;
      if (nl < 0 || nl > 1) break;
      const hex = toHex(hslToRgb({ h, s, l: nl }));
      const after = contrast(hex, bg);
      if (after + 1e-9 >= min) {
        if (!best || step < best.step) {
          best = { hex, after, step, deltaL: Math.round((nl - l) * 1000) / 1000, direction: direction < 0 ? 'darker' : 'lighter' };
        }
        break;
      }
    }
  }
  if (!best) {
    return { ok: false, ratio, suggestion: null, ratioAfter: null, deltaL: null, direction: null, error: '同色相下无法达到要求，需换色相或换背景' };
  }
  return { ok: false, ratio, suggestion: best.hex, ratioAfter: best.after, deltaL: best.deltaL, direction: best.direction };
}

function arg(name) {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
}

function main() {
  const fg = arg('--fg');
  const bg = arg('--bg');
  if (!fg || !bg) {
    console.error('用法：node scripts/suggest-contrast.mjs --fg "#7FA9D1" --bg "#FFFFFF" [--min 4.5] [--json]');
    process.exit(2);
  }
  const min = Number(arg('--min') || CONSTRAINTS.contrast.text);
  let res;
  try {
    res = suggest(fg, bg, min);
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({ fg, bg, min, ...res }, null, 2));
  } else if (res.ok) {
    console.log(`${fg} on ${bg} = ${res.ratio.toFixed(2)}:1，已达到 ${min}:1`);
  } else if (res.suggestion) {
    console.log(`${fg} on ${bg} = ${res.ratio.toFixed(2)}:1，未达 ${min}:1`);
    console.log(`建议：${res.suggestion}（${res.ratioAfter.toFixed(2)}:1，${res.direction === 'darker' ? '加深' : '提亮'} ΔL ${res.deltaL >= 0 ? '+' : ''}${res.deltaL}）`);
  } else {
    console.log(`${fg} on ${bg} = ${res.ratio.toFixed(2)}:1，${res.error}`);
  }
  process.exit(res.ok || res.suggestion ? 0 : 1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
