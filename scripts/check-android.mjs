#!/usr/bin/env node
/**
 * check-android.mjs — 安卓令牌一致性校验（零依赖）。
 *
 * 单一来源是 tokens.css；android/DSTheme.kt 是它的 Kotlin / Compose 映射。
 * 本脚本检查：
 *   1. DSColorLight / DSColorDark 与 tokens.css 浅 / 深颜色令牌逐条相等（含 rgba 遮罩的 ARGB）；
 *   2. DSSpace、DSRadius 的 .dp 数值与 --ui-space-* / 布局 / --ui-radius-* 一致；
 *   3. DSType 的 fontSize 与 --ui-fs-* 一致；
 *   4. DSMotion 的时长（秒 → 毫秒）与缓动曲线数值与 --ui-dur-* / --ui-ease-* 一致。
 *
 * 用法：node scripts/check-android.mjs [--json]   任一项失败退出码 1。
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTokensCss } from './check-tokens.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ANDROID_FILE = 'android/DSTheme.kt';

/** bgSoft → bg-soft；ink2 → ink-2；fsDisplay → fs-display */
export function kebab(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([a-z])(\d)/g, '$1-$2')
    .toLowerCase();
}

/** 取 `object Name { ... }`（或 `object Name : Interface { ... }`）的花括号内容，支持嵌套 */
export function objectBlock(src, name) {
  const i = src.search(new RegExp(`object\\s+${name}\\b`));
  if (i < 0) return '';
  const start = src.indexOf('{', i);
  if (start < 0) return '';
  let depth = 0;
  for (let j = start; j < src.length; j++) {
    if (src[j] === '{') depth++;
    else if (src[j] === '}') {
      depth--;
      if (depth === 0) return src.slice(start + 1, j);
    }
  }
  return '';
}

/** `#RRGGBB` 或 `rgba(r,g,b,a)` → `0xAARRGGBB`（大写），无法解析返回 null */
export function toArgb(value) {
  const v = String(value).trim();
  const hex = v.match(/^#([0-9a-f]{6})$/i);
  if (hex) return `0x${'FF' + hex[1].toUpperCase()}`;
  const rgba = v.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i);
  if (rgba) {
    const a = rgba[4] === undefined ? 1 : parseFloat(rgba[4]);
    const byte = (n) => Math.round(n).toString(16).padStart(2, '0').toUpperCase();
    return `0x${byte(a * 255)}${byte(+rgba[1])}${byte(+rgba[2])}${byte(+rgba[3])}`;
  }
  return null;
}

const toPx = (v) => parseFloat(String(v));
const toMs = (v) => Math.round(parseFloat(String(v)) * 1000);

function parseBezier(tok) {
  const m = String(tok).match(/^cubic-bezier\(([^)]+)\)$/);
  if (!m) return null;
  return m[1].split(',').map((n) => parseFloat(n.trim()));
}

export function run() {
  const checks = [];
  const add = (name, diffs) => checks.push({ name, ok: diffs.length === 0, detail: diffs });

  let src = '';
  try {
    src = readFileSync(path.join(ROOT, ANDROID_FILE), 'utf8');
  } catch {
    add(`${ANDROID_FILE} 可读取`, ['文件不存在']);
    return checks;
  }

  const tokens = loadTokensCss();

  // 1. 颜色
  for (const [mode, blockName] of [['light', 'DSColorLight'], ['dark', 'DSColorDark']]) {
    const diffs = [];
    const block = objectBlock(src, blockName);
    if (!block) diffs.push(`缺少 object ${blockName}`);
    const got = {};
    const re = /(?:override\s+)?val\s+(\w+)\s*=\s*Color\((0x[0-9A-Fa-f]{8})\)/g;
    let m;
    while ((m = re.exec(block))) got[`--ui-${kebab(m[1])}`] = `0x${m[2].slice(2).toUpperCase()}`;
    const expected = {};
    for (const [k, v] of Object.entries(tokens[mode])) {
      const argb = toArgb(v);
      if (argb) expected[k] = argb;
    }
    for (const [k, v] of Object.entries(expected)) {
      if (!(k in got)) diffs.push(`${blockName} 缺少 ${k}`);
      else if (got[k] !== v) diffs.push(`${k}: tokens.css ${v} ≠ ${blockName} ${got[k]}`);
    }
    for (const k of Object.keys(got)) if (!(k in expected)) diffs.push(`${blockName} 多出 ${k}`);
    add(`${blockName} 与 tokens.css ${mode === 'light' ? '浅色' : '深色'}颜色令牌一致`, diffs);
  }

  // 2. 尺寸（DSSpace / DSRadius）：块内每个 val = N.dp 都要在 tokens.css 有同名令牌且值相等
  for (const [blockName, label, prefix] of [['DSSpace', '间距与布局', '--ui-'], ['DSRadius', '圆角', '--ui-radius-']]) {
    const diffs = [];
    const block = objectBlock(src, blockName);
    if (!block) diffs.push(`缺少 object ${blockName}`);
    const re = /val\s+(\w+)\s*=\s*([\d.]+)\.dp/g;
    let m;
    const seen = new Set();
    while ((m = re.exec(block))) {
      const key = `${prefix}${kebab(m[1])}`;
      seen.add(key);
      if (!(key in tokens.light)) diffs.push(`${blockName}.${m[1]} 对应 ${key} 不在 tokens.css`);
      else if (toPx(tokens.light[key]) !== parseFloat(m[2])) diffs.push(`${key}: tokens.css ${tokens.light[key]} ≠ ${blockName}.${m[1]} ${m[2]}dp`);
    }
    const required = blockName === 'DSSpace'
      ? Object.keys(tokens.light).filter((k) => /^--ui-(space-\d+|content-max|gutter|tap-min|row-min)$/.test(k))
      : Object.keys(tokens.light).filter((k) => /^--ui-radius-/.test(k));
    for (const k of required) if (!seen.has(k)) diffs.push(`${blockName} 缺少 ${k}`);
    add(`${blockName} 与 tokens.css ${label}令牌一致`, diffs);
  }

  // 3. 字阶
  {
    const diffs = [];
    const block = objectBlock(src, 'DSType');
    if (!block) diffs.push('缺少 object DSType');
    const re = /val\s+(\w+)\s*=\s*TextStyle\(\s*fontSize\s*=\s*([\d.]+)\.sp/g;
    let m;
    const seen = new Set();
    while ((m = re.exec(block))) {
      const key = `--ui-fs-${m[1].toLowerCase()}`;
      seen.add(key);
      if (!(key in tokens.light)) diffs.push(`DSType.${m[1]} 对应 ${key} 不在 tokens.css`);
      else if (toPx(tokens.light[key]) !== parseFloat(m[2])) diffs.push(`${key}: tokens.css ${tokens.light[key]} ≠ DSType.${m[1]} ${m[2]}sp`);
    }
    const required = Object.keys(tokens.light).filter((k) => /^--ui-fs-/.test(k));
    for (const k of required) if (!seen.has(k)) diffs.push(`DSType 缺少 ${k}`);
    add('DSType 与 tokens.css 字号令牌一致', diffs);
  }

  // 4. 动效：时长 + 曲线
  {
    const diffs = [];
    const block = objectBlock(src, 'DSMotion');
    if (!block) diffs.push('缺少 object DSMotion');
    const seen = new Set();
    const durRe = /const\s+val\s+(\w+)\s*=\s*(\d+)/g;
    let m;
    while ((m = durRe.exec(block))) {
      const key = `--ui-dur-${kebab(m[1])}`;
      seen.add(key);
      if (!(key in tokens.light)) diffs.push(`DSMotion.${m[1]} 对应 ${key} 不在 tokens.css`);
      else if (toMs(tokens.light[key]) !== parseInt(m[2], 10)) diffs.push(`${key}: tokens.css ${tokens.light[key]} ≠ DSMotion.${m[1]} ${m[2]}ms`);
    }
    for (const k of Object.keys(tokens.light).filter((k) => /^--ui-dur-/.test(k))) if (!seen.has(k)) diffs.push(`DSMotion 缺少 ${k}`);

    const easeSeen = new Set();
    const easeRe = /val\s+(ease\w+)\s*=\s*CubicBezierEasing\(([^)]+)\)/g;
    while ((m = easeRe.exec(block))) {
      const key = `--ui-ease-${kebab(m[1]).replace(/^ease-/, '')}`;
      easeSeen.add(key);
      const got = m[2].split(',').map((s) => parseFloat(s));
      const want = parseBezier(tokens.light[key]);
      if (!want) diffs.push(`DSMotion.${m[1]} 对应 ${key} 不在 tokens.css`);
      else if (got.length !== want.length || got.some((n, i) => Math.abs(n - want[i]) > 1e-6)) {
        diffs.push(`${key}: tokens.css ${tokens.light[key]} ≠ DSMotion.${m[1]} (${got.join(', ')})`);
      }
    }
    for (const k of Object.keys(tokens.light).filter((k) => /^--ui-ease-/.test(k))) if (!easeSeen.has(k)) diffs.push(`DSMotion 缺少 ${k}`);
    add('DSMotion 与 tokens.css 动效令牌一致（时长 + 曲线）', diffs);
  }

  return checks;
}

function main() {
  const checks = run();
  const failed = checks.filter((c) => !c.ok);
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({ ok: failed.length === 0, checks }, null, 2));
  } else {
    for (const c of checks) {
      console.log(`${c.ok ? '  ok  ' : ' FAIL '} ${c.name}`);
      for (const d of c.detail) console.log(`         · ${d}`);
    }
    console.log(`\n${checks.length} 项检查，${failed.length} 项未通过`);
  }
  process.exit(failed.length ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
