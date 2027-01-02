#!/usr/bin/env node
/**
 * contrast.mjs — 柔和卡片设计规范的对比度校验（零依赖，Node 18+）。
 *
 * 用法：
 *   node scripts/contrast.mjs [tokens.css] [--json]
 *   node scripts/contrast.mjs --fg "#2A5D8F" --bg "#FFFFFF" [--min 4.5]
 *
 * 不带参数时读取仓库根目录的 tokens.css，检查浅色与深色两套令牌里
 * 规范依赖的全部文字 / 图形配对。任一项不达下限，退出码为 1。
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONSTRAINTS } from './constraints.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// ---------- 颜色 ----------
export function parseColor(input) {
  const s = String(input).trim().toLowerCase();
  let m = s.match(/^#([0-9a-f]{3})$/);
  if (m) {
    const [r, g, b] = [...m[1]].map((c) => parseInt(c + c, 16));
    return { r, g, b };
  }
  m = s.match(/^#([0-9a-f]{6})$/);
  if (m) {
    const v = parseInt(m[1], 16);
    return { r: (v >> 16) & 255, g: (v >> 8) & 255, b: v & 255 };
  }
  throw new Error(`不识别颜色：${input}（只接受 #rgb 与 #rrggbb）`);
}

export function luminance(hex) {
  const c = parseColor(hex);
  const lin = [c.r, c.g, c.b]
    .map((v) => v / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

export function contrast(fg, bg) {
  const a = luminance(fg);
  const b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

// ---------- 令牌解析 ----------
function block(src, selector) {
  const i = src.indexOf(selector);
  if (i < 0) return '';
  const start = src.indexOf('{', i);
  const end = src.indexOf('}', start);
  return src.slice(start + 1, end);
}

export function parseVars(text) {
  const out = {};
  const re = /--([\w-]+)\s*:\s*([^;]+);/g;
  let m;
  while ((m = re.exec(text))) out[`--${m[1]}`] = m[2].trim().replace(/\s+/g, ' ');
  return out;
}

export function parseTokens(src) {
  // 去掉 HTML 注释，兼容把 tokens.css 或 index.html 的 <style> 传进来
  const css = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/<[^>]+>/g, '');
  return {
    light: parseVars(block(css, ':root')),
    dark: parseVars(block(css, '[data-theme="dark"]')),
    bigfont: parseVars(block(css, 'html[data-bigfont]')),
  };
}

// ---------- 配对表 ----------
// [前景, 背景, 最低比值, 场景]；阈值来自 constraints.json（text / graphic）
const TEXT_MIN = CONSTRAINTS.contrast.text;
const GRAPHIC_MIN = CONSTRAINTS.contrast.graphic;

export const PAIRS = [
  ['--ui-ink', '--ui-bg', TEXT_MIN, '正文 on 页面底'],
  ['--ui-ink', '--ui-surface', TEXT_MIN, '正文 on 卡片'],
  ['--ui-ink', '--ui-surface-muted', TEXT_MIN, '正文 on 浅底'],
  ['--ui-ink-2', '--ui-bg', TEXT_MIN, '次文字 on 页面底'],
  ['--ui-ink-2', '--ui-surface', TEXT_MIN, '次文字 on 卡片'],
  ['--ui-ink-2', '--ui-surface-muted', TEXT_MIN, '次文字 on 浅底'],
  ['--ui-ink-3', '--ui-bg', TEXT_MIN, '辅助文字 on 页面底'],
  ['--ui-ink-3', '--ui-surface', TEXT_MIN, '辅助文字 on 卡片'],
  ['--ui-ink-3', '--ui-surface-muted', TEXT_MIN, '辅助文字 on 浅底'],
  ['--ui-primary-strong', '--ui-bg', TEXT_MIN, '主色文字 on 页面底'],
  ['--ui-primary-strong', '--ui-surface', TEXT_MIN, '主色文字 on 卡片'],
  ['--ui-primary-strong', '--ui-surface-muted', TEXT_MIN, '主色文字 on 浅底'],
  ['--ui-primary-strong', '--ui-primary-soft', TEXT_MIN, '主色文字 on 主色柔底'],
  ['--ui-on-primary', '--ui-primary-strong', TEXT_MIN, '主按钮文字 on 主色'],
  ['--ui-warn-ink', '--ui-surface', TEXT_MIN, '警示文字 on 卡片'],
  ['--ui-warn-ink', '--ui-surface-muted', TEXT_MIN, '警示文字 on 浅底'],
  ['--ui-alert-ink', '--ui-alert-soft', TEXT_MIN, '异常文字 on 警示浅底'],
  ['--ui-gold-ink', '--ui-surface', TEXT_MIN, '金色文字 on 卡片'],
  ['--ui-ink', '--ui-heat-1', TEXT_MIN, '色阶 1 上的文字'],
  ['--ui-ink', '--ui-heat-2', TEXT_MIN, '色阶 2 上的文字'],
  ['--ui-ink', '--ui-heat-3', TEXT_MIN, '色阶 3 上的文字'],
  ['--ui-on-primary', '--ui-heat-4', TEXT_MIN, '色阶 4 上的文字'],
  ['--ui-primary', '--ui-bg', GRAPHIC_MIN, '主色图形 on 页面底'],
  ['--ui-primary', '--ui-surface', GRAPHIC_MIN, '主色图形 on 卡片'],
  ['--ui-info', '--ui-surface', GRAPHIC_MIN, '信息图形 on 卡片'],
  ['--ui-focus', '--ui-surface', GRAPHIC_MIN, '焦点环 on 卡片'],
  ['--ui-on-primary', '--ui-primary', GRAPHIC_MIN, '主色底上的大字 / 图形'],
];

export function check(tokens) {
  const results = [];
  for (const [theme, vars] of [['light', tokens.light], ['dark', tokens.dark]]) {
    for (const [fgKey, bgKey, min, use] of PAIRS) {
      const fg = vars[fgKey];
      const bg = vars[bgKey];
      if (!fg || !bg) {
        results.push({ theme, fgKey, bgKey, use, min, ratio: null, ok: false, error: `缺少令牌 ${!fg ? fgKey : bgKey}` });
        continue;
      }
      let ratio;
      try {
        ratio = contrast(fg, bg);
      } catch (e) {
        results.push({ theme, fgKey, bgKey, use, min, ratio: null, ok: false, error: e.message });
        continue;
      }
      results.push({ theme, fgKey, bgKey, use, min, ratio, ok: ratio + 1e-9 >= min });
    }
  }
  return results;
}

// ---------- CLI ----------
function arg(name) {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
}

function main() {
  const fg = arg('--fg');
  const bg = arg('--bg');
  if (fg || bg) {
    if (!fg || !bg) {
      console.error('--fg 与 --bg 需要同时给出');
      process.exit(2);
    }
    const min = Number(arg('--min') || 4.5);
    const ratio = contrast(fg, bg);
    const ok = ratio + 1e-9 >= min;
    console.log(`${fg} on ${bg} = ${ratio.toFixed(2)}:1（下限 ${min}:1）${ok ? ' PASS' : ' FAIL'}`);
    process.exit(ok ? 0 : 1);
  }

  const fileArg = process.argv.slice(2).find((a) => !a.startsWith('--'));
  const file = fileArg ? path.resolve(fileArg) : path.join(ROOT, 'tokens.css');
  const tokens = parseTokens(readFileSync(file, 'utf8'));
  const results = check(tokens);
  const failed = results.filter((r) => !r.ok);

  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({ file, ok: failed.length === 0, total: results.length, failed, results }, null, 2));
  } else {
    for (const theme of ['light', 'dark']) {
      console.log(`\n== ${theme === 'light' ? '浅色' : '深色'} ==`);
      for (const r of results.filter((x) => x.theme === theme)) {
        const ratio = r.ratio === null ? '  —  ' : r.ratio.toFixed(2).padStart(6);
        console.log(`${r.ok ? '  ok  ' : ' FAIL '} ${ratio}  min ${r.min.toFixed(1)}  ${r.use}（${r.fgKey} / ${r.bgKey}）${r.error ? ' — ' + r.error : ''}`);
      }
    }
    console.log(`\n${results.length} 对，${failed.length} 项未达标 · ${path.relative(ROOT, file) || file}`);
  }
  process.exit(failed.length ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
