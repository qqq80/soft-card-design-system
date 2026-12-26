#!/usr/bin/env node
/**
 * check-tokens.mjs — 令牌一致性校验（零依赖）。
 *
 * 单一来源是 tokens.css。本脚本检查：
 *   1. index.html 内联的 :root / [data-theme="dark"] / html[data-bigfont] 与 tokens.css 一致；
 *   2. index.html 的 #tokenCode 代码块与 tokens.css 逐条一致；
 *   3. soft-card.css 与 examples/example.html 不出现写死的颜色值（hex / rgb / hsl）；
 *   4. soft-card.css 用到的每个 var(--ui-*) 都在 tokens.css 里定义。
 *
 * 用法：node scripts/check-tokens.mjs [--json]   任一项失败退出码 1。
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function read(rel) {
  return readFileSync(path.join(ROOT, rel), 'utf8');
}

function block(src, selector) {
  const i = src.indexOf(selector);
  if (i < 0) return '';
  const start = src.indexOf('{', i);
  const end = src.indexOf('}', start);
  return src.slice(start + 1, end);
}

function parseVars(text) {
  const out = {};
  const re = /--([\w-]+)\s*:\s*([^;]+);/g;
  let m;
  while ((m = re.exec(text))) out[`--${m[1]}`] = m[2].trim().replace(/\s+/g, ' ');
  return out;
}

function norm(v) {
  return String(v).trim().replace(/\s+/g, ' ').replace(/\s*,\s*/g, ',');
}

export function loadTokensCss(rel = 'tokens.css') {
  const css = read(rel).replace(/\/\*[\s\S]*?\*\//g, '');
  return {
    light: parseVars(block(css, ':root')),
    dark: parseVars(block(css, '[data-theme="dark"]')),
    bigfont: parseVars(block(css, 'html[data-bigfont]')),
  };
}

export function loadIndexTokens(html) {
  const style = html.match(/<style>([\s\S]*?)<\/style>/);
  const inline = style ? style[1].replace(/\/\*[\s\S]*?\*\//g, '') : '';
  const pre = html.match(/<pre id="tokenCode">([\s\S]*?)<\/pre>/);
  const code = pre ? pre[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&') : '';
  return {
    inline: {
      light: parseVars(block(inline, ':root')),
      dark: parseVars(block(inline, '[data-theme="dark"]')),
      bigfont: parseVars(block(inline, 'html[data-bigfont]')),
    },
    code: {
      light: parseVars(block(code, ':root')),
      dark: parseVars(block(code, '[data-theme="dark"]')),
      bigfont: parseVars(block(code, 'html[data-bigfont]')),
    },
  };
}

function compareMaps(a, b, { allowExtra }) {
  const diffs = [];
  for (const [k, v] of Object.entries(a)) {
    if (!(k in b)) diffs.push(`缺少 ${k}`);
    else if (norm(v) !== norm(b[k])) diffs.push(`${k}: ${v} ≠ ${b[k]}`);
  }
  if (!allowExtra) {
    for (const k of Object.keys(b)) if (!(k in a)) diffs.push(`多出 ${k}`);
  }
  return diffs;
}

export function run() {
  const checks = [];
  const add = (name, diffs) => checks.push({ name, ok: diffs.length === 0, detail: diffs });

  const tokens = loadTokensCss('tokens.css');
  const idx = loadIndexTokens(read('index.html'));

  // index 内联块允许带文档自用的额外令牌（如 --ui-font-mono），但令牌集合必须覆盖 tokens.css 且值一致
  add('index.html 内联 :root 与 tokens.css 一致', compareMaps(tokens.light, idx.inline.light, { allowExtra: true }));
  add('index.html 内联深色块与 tokens.css 一致', compareMaps(tokens.dark, idx.inline.dark, { allowExtra: false }));
  add('index.html 内联大字块与 tokens.css 一致', compareMaps(tokens.bigfont, idx.inline.bigfont, { allowExtra: true }));

  // 代码块是给用户复制的，必须与 tokens.css 完全同集同值
  add('index.html #tokenCode 浅色块与 tokens.css 一致', compareMaps(tokens.light, idx.code.light, { allowExtra: false }));
  add('index.html #tokenCode 深色块与 tokens.css 一致', compareMaps(tokens.dark, idx.code.dark, { allowExtra: false }));
  add('index.html #tokenCode 大字块与 tokens.css 一致', compareMaps(tokens.bigfont, idx.code.bigfont, { allowExtra: false }));

  // references/tokens.md 的颜色表与 tokens.css 一致
  const mdDiffs = [];
  try {
    const md = read('references/tokens.md');
    const re = /^\|\s*`(--ui-[a-z0-9-]+)`\s*\|\s*`(#[0-9A-Fa-f]{6})`\s*\|\s*`(#[0-9A-Fa-f]{6})`/gm;
    const inMd = {};
    let mm;
    while ((mm = re.exec(md))) inMd[mm[1]] = [mm[2].toUpperCase(), mm[3].toUpperCase()];
    const colorKeys = Object.keys(tokens.light).filter((k) => /^#[0-9a-f]{6}$/i.test(tokens.light[k]));
    for (const k of colorKeys) {
      if (!(k in inMd)) { mdDiffs.push(`tokens.md 缺颜色行 ${k}`); continue; }
      if (inMd[k][0] !== tokens.light[k].toUpperCase()) mdDiffs.push(`${k} 浅色 ${inMd[k][0]} ≠ ${tokens.light[k]}`);
      if (inMd[k][1] !== tokens.dark[k].toUpperCase()) mdDiffs.push(`${k} 深色 ${inMd[k][1]} ≠ ${tokens.dark[k]}`);
    }
    for (const k of Object.keys(inMd)) if (!colorKeys.includes(k)) mdDiffs.push(`tokens.md 多出颜色行 ${k}`);
  } catch {
    mdDiffs.push('references/tokens.md 不可读');
  }
  add('references/tokens.md 颜色表与 tokens.css 一致', mdDiffs);

  // 组件样式与示例页：不得写死颜色
  const colorLiteral = /#[0-9a-fA-F]{3,8}\b|\brgba?\s*\(|\bhsla?\s*\(/g;
  for (const rel of ['soft-card.css', 'examples/example.html']) {
    let text = '';
    try {
      text = read(rel);
    } catch {
      add(`${rel} 可读取`, [`文件不存在`]);
      continue;
    }
    const hits = [];
    const lines = text.split('\n');
    lines.forEach((line, i) => {
      // 允许 HTML 里的锚点 id（如 href="#demo"），只查 CSS 值形态
      const cleaned = rel.endsWith('.html') ? line.replace(/href="#[^"]*"/g, '').replace(/id="[^"]*"/g, '') : line;
      const m = cleaned.match(colorLiteral);
      if (m) hits.push(`第 ${i + 1} 行: ${m.join(', ')}`);
    });
    add(`${rel} 无写死颜色（hex / rgb / hsl）`, hits);
  }

  // soft-card.css 的 var 引用全部要有定义（跨浅色 + 深色 + 大字 + 文档内联）
  let soft = '';
  try {
    soft = read('soft-card.css');
  } catch {}
  const defined = new Set([
    ...Object.keys(tokens.light),
    ...Object.keys(tokens.dark),
    ...Object.keys(tokens.bigfont),
    ...Object.keys(idx.inline.light),
  ]);
  const missing = [];
  const seen = new Set();
  const re = /var\((--ui-[a-z0-9-]+)/g;
  let m;
  while ((m = re.exec(soft))) {
    const name = m[1];
    if (!seen.has(name) && !defined.has(name)) {
      seen.add(name);
      missing.push(name);
    }
  }
  add('soft-card.css 引用的 var(--ui-*) 均有定义', missing);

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
