#!/usr/bin/env node
/**
 * check-css.mjs — 组件样式字面量拦截（零依赖）。
 *
 * 范围：soft-card.css 与 examples/*.html（示例页内联样式同样算组件用法）。
 * 拦截以下「绕过令牌」的字面量：
 *   1. border-radius / font-size / padding / margin / gap 出现非 var(--ui-*) 的数值；
 *      白名单：0、auto、inherit、50%（仅 border-radius）、calc() 且只含 var() 与运算符；
 *   2. 颜色写死：hex / rgb() / rgba() / hsl() / hsla()；
 *   3. transition / animation 里写死时长（.2s / 200ms）、cubic-bezier(...) 或裸写缓动关键字（ease / ease-in / ease-out / ease-in-out / linear）；
 *   4. transition-delay / animation-delay 写死延迟：只放行 45ms 错峰步进（如 calc(var(--i) * 45ms)）与 0；
 *   5. z-index 写死数字（只允许 var(--ui-z-*)）。
 *
 * 不检查：width / height / min-height / top / left 等外形尺寸（属组件风格，不归令牌管）。
 *
 * 用法：node scripts/check-css.mjs [--json]   任一项失败退出码 1。
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const SPACING_PROPS = ['border-radius', 'font-size', 'padding', 'margin', 'gap'];
const WHITELIST = new Set(['0', 'auto', 'inherit', 'initial', 'unset', 'none']);
const UNIT_LITERAL = /\d*\.?\d+(?:px|rem|em|%|pt|vh|vw|vmin|vmax|ch)\b/i;
const COLOR_LITERAL = /#[0-9a-fA-F]{3,8}\b|\brgba?\s*\(|\bhsla?\s*\(/;
const MOTION_LITERAL = /(?:^|[\s,(])\d*\.?\d+m?s\b|cubic-bezier\s*\(/i;
const EASING_KEYWORD = /\b(?:ease(?:-in-out|-in|-out)?|linear)\b(?!-)/i;

/** 去掉注释、把 var(--x) 折叠为占位，便于只检查字面量 */
function stripNoise(text, isHtml) {
  let s = text.replace(/\/\*[\s\S]*?\*\//g, '');
  if (isHtml) s = s.replace(/<script[\s\S]*?<\/script>/gi, '');
  return s;
}

function unwrapVars(value) {
  // 递归折叠 var(...)，保留结构字符
  let prev;
  let v = value;
  let guard = 0;
  do {
    prev = v;
    v = v.replace(/var\(\s*--[\w-]+\s*(?:,[^()]*)?\)/g, 'VAR');
  } while (v !== prev && guard++ < 5);
  return v;
}

/** 从文本中提取所有 `prop: value;` / `prop: value}` / 内联 style 里的声明 */
function declarations(text) {
  const out = [];
  const re = /(?<![\w-])([a-z-]+)\s*:\s*([^;{}"']+)/gi;
  let m;
  while ((m = re.exec(text))) out.push({ prop: m[1].toLowerCase(), value: m[2].trim() });
  return out;
}

/** 扫描一段 CSS / HTML 文本，返回按类别分组的问题行 */
export function scan(text, { html = false, label = '' } = {}) {
  const body = stripNoise(text, html);
  const hits = [];
  const add = (rule, line, snippet) => hits.push(`${label ? label + ' ' : ''}${rule} · ${line} · ${snippet}`);
  for (const { prop, value } of declarations(body)) {
    const bare = unwrapVars(value).trim();
    if (SPACING_PROPS.includes(prop)) {
      if (bare === '50%' && prop === 'border-radius') continue;
      if (WHITELIST.has(bare)) continue;
      if (UNIT_LITERAL.test(bare)) add(prop, prop, value.slice(0, 60));
      continue;
    }
    if (prop === 'transition' || prop === 'animation' || prop === 'transition-duration' || prop === 'animation-duration') {
      if (MOTION_LITERAL.test(value)) add('motion', prop, value.slice(0, 70));
      else if (EASING_KEYWORD.test(bare)) add('easing', prop, value.slice(0, 70));
      continue;
    }
    if (prop === 'transition-delay' || prop === 'animation-delay') {
      const times = bare.match(/\d*\.?\d+m?s\b/g) || [];
      if (times.some((t) => t !== '45ms' && t !== '0s' && t !== '0ms')) add('delay', prop, value.slice(0, 60));
      continue;
    }
    if (prop === 'z-index') {
      if (!/^var\(\s*--ui-z-[\w-]+\s*\)$/.test(value.trim())) add('z-index', prop, value.slice(0, 40));
      continue;
    }
    if (COLOR_LITERAL.test(value)) add('color', prop, value.slice(0, 60));
  }
  return hits;
}

export function files() {
  const list = ['soft-card.css'];
  const dir = path.join(ROOT, 'examples');
  if (existsSync(dir)) {
    for (const f of readdirSync(dir).sort()) if (f.endsWith('.html')) list.push(`examples/${f}`);
  }
  return list;
}

export function run() {
  const checks = [];
  for (const rel of files()) {
    const hits = [];
    try {
      const text = readFileSync(path.join(ROOT, rel), 'utf8');
      hits.push(...scan(text, { html: rel.endsWith('.html'), label: rel }));
    } catch {
      hits.push(`${rel} 不可读`);
    }
    checks.push({ name: `${rel} 无绕过令牌的字面量`, ok: hits.length === 0, detail: hits });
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
