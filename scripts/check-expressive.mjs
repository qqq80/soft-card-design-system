#!/usr/bin/env node
/**
 * check-expressive.mjs — 表现层（Expressive Tier）一致性校验（零依赖）。
 *
 * 单一来源是 expressive-tokens.css（--ex-*）。本脚本检查：
 *   1. 表现层令牌齐全且值固定（5 时长 + 1 错峰 + 3 曲线）；
 *   2. 表现层不定义 / 不覆盖 --ui-*，核心 tokens.css / soft-card.css 不引用 --ex-*；
 *   3. expressive.css 与夏夏嵌入壳不写死颜色 / 圆角 / 字号 / 动效字面量 / z-index，
 *      并包含显式作用域与 prefers-reduced-motion 降级；
 *   4. showcase.html 显式启用 data-surface="expressive"、本地 iframe 均存在、无外链资源；
 *   5. DawnUI（PolyForm Noncommercial）保留 Required Notice 与许可，夏夏（MIT）保留 LICENSE.txt；
 *   6. android/DSExpress.kt 的时长 / 曲线 / 错峰 / 弹簧与 expressive-tokens.css 一致；
 *   7. 文档入口 DESIGN-EXPRESSIVE.md、references/expressive.md、THIRD-PARTY-NOTICES.md 存在。
 *
 * 用法：node scripts/check-expressive.mjs [--json]   任一项失败退出码 1。
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { objectBlock } from './check-android.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n?/g, '\n');
const exists = (rel) => existsSync(path.join(ROOT, rel));

export const EXPECTED_DURATIONS = {
  tap: 120,
  step: 240,
  scene: 480,
  hero: 760,
  cinematic: 1200,
};
export const EXPECTED_STAGGER = 70;
export const EXPECTED_CURVES = {
  glide: [0.16, 1, 0.3, 1],
  sweep: [0.65, 0, 0.35, 1],
  pop: [0.34, 1.56, 0.64, 1],
};
export const EXPECTED_SPRINGS = {
  response: 0.42,
  dampingRatio: 0.68,
  stackResponse: 0.5,
  stackDampingRatio: 0.85,
};

const SPACING_PROPS = ['border-radius', 'font-size'];
const WHITELIST = new Set(['0', 'auto', 'inherit', 'initial', 'unset', 'none']);
const UNIT_LITERAL = /\d*\.?\d+(?:px|rem|em|%|pt|vh|vw|vmin|vmax|ch)\b/i;
const COLOR_LITERAL = /#[0-9a-fA-F]{3,8}\b|\brgba?\s*\(|\bhsla?\s*\(/;
const TIME_LITERAL = /\d*\.?\d+m?s\b/i;
const BEZIER_LITERAL = /cubic-bezier\s*\(/i;
const EASING_KEYWORD = /\b(?:ease(?:-in-out|-in|-out)?|linear)\b(?!-)/i;

function stripNoise(text, html) {
  let s = text.replace(/\/\*[\s\S]*?\*\//g, '');
  if (html) s = s.replace(/<script[\s\S]*?<\/script>/gi, '');
  return s;
}

function unwrapVars(value) {
  let v = value;
  let prev;
  let guard = 0;
  do {
    prev = v;
    v = v.replace(/var\(\s*--[\w-]+\s*(?:,[^()]*)?\)/g, 'VAR');
  } while (v !== prev && guard++ < 5);
  return v;
}

function declarations(text) {
  const out = [];
  const re = /(?<![\w-])([a-z-]+)\s*:\s*([^;{}"']+)/gi;
  let m;
  while ((m = re.exec(text))) out.push({ prop: m[1].toLowerCase(), value: m[2].trim() });
  return out;
}

const norm = (v) => String(v).trim().replace(/\s+/g, ' ').replace(/\s*,\s*/g, ',').replace(/^0\./, '.').replace(/(^|[^\d])0\./g, '$1.');

/** 解析 --ex-* 变量（取首次出现；深层覆盖不参与） */
export function parseExpressiveTokens(css) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const out = {};
  const re = /--(ex-[\w-]+)\s*:\s*([^;]+);/g;
  let m;
  while ((m = re.exec(clean))) {
    const key = `--${m[1]}`;
    if (!(key in out)) out[key] = m[2].trim().replace(/\s+/g, ' ');
  }
  return out;
}

export function scanExpressiveCss(text, { html = false, label = '' } = {}) {
  const body = stripNoise(text, html);
  const hits = [];
  const add = (rule, line, snippet) => hits.push(`${label ? label + ' ' : ''}${rule} · ${line} · ${snippet}`);
  for (const { prop, value } of declarations(body)) {
    if (prop.startsWith('--')) continue;
    const bare = unwrapVars(value).trim();
    if (SPACING_PROPS.includes(prop)) {
      if (prop === 'border-radius' && bare === '50%') continue;
      if (WHITELIST.has(bare)) continue;
      if (UNIT_LITERAL.test(bare)) add('literal', prop, value.slice(0, 60));
      continue;
    }
    if (prop === 'transition' || prop === 'animation' || prop === 'transition-duration' || prop === 'animation-duration') {
      if (TIME_LITERAL.test(value)) add('motion', prop, value.slice(0, 70));
      else if (BEZIER_LITERAL.test(value)) add('motion', prop, value.slice(0, 70));
      else if (EASING_KEYWORD.test(bare)) add('easing', prop, value.slice(0, 70));
      continue;
    }
    if (prop === 'transition-delay' || prop === 'animation-delay') {
      if (TIME_LITERAL.test(value) && !/var\(/.test(value)) add('delay', prop, value.slice(0, 60));
      continue;
    }
    if (prop === 'z-index') {
      if (!/^var\(\s*--(ui|ex)-z-[\w-]+\s*\)$/.test(value.trim())) add('z-index', prop, value.slice(0, 40));
      continue;
    }
    if (COLOR_LITERAL.test(value)) add('color', prop, value.slice(0, 60));
  }
  return hits;
}

function parseKtMotion(src) {
  const block = objectBlock(src, 'DSExpressMotion');
  const dur = {};
  let m;
  const durRe = /const\s+val\s+(\w+)\s*=\s*(\d+)/g;
  while ((m = durRe.exec(block))) dur[m[1]] = parseInt(m[2], 10);
  const curves = {};
  const easeRe = /val\s+(\w+)\s*=\s*CubicBezierEasing\(([^)]+)\)/g;
  while ((m = easeRe.exec(block))) curves[m[1]] = m[2].split(',').map((n) => parseFloat(n.trim()));
  return { dur, curves };
}

function parseKtSprings(src) {
  const block = objectBlock(src, 'DSExpressSpring');
  const out = {};
  let m;
  const re = /const\s+val\s+(\w+)\s*=\s*([\d.]+)f/g;
  while ((m = re.exec(block))) out[m[1]] = parseFloat(m[2]);
  return out;
}

export function run() {
  const checks = [];
  const add = (name, hits) => checks.push({ name, ok: hits.length === 0, detail: hits });

  // 1. 令牌齐全
  let tokens = {};
  const tokenHits = [];
  try {
    tokens = parseExpressiveTokens(read('expressive-tokens.css'));
    for (const [name, ms] of Object.entries(EXPECTED_DURATIONS)) {
      const key = `--ex-dur-${name}`;
      const sec = String(ms / 1000);
      if (!(key in tokens)) tokenHits.push(`缺少 ${key}`);
      else if (Number.isNaN(parseFloat(tokens[key])) || Math.abs(parseFloat(tokens[key]) * 1000 - ms) > 1e-6) {
        tokenHits.push(`${key}: ${tokens[key]} ≠ ${sec}s`);
      } else if (!/(?:s|ms)$/.test(tokens[key].trim())) {
        tokenHits.push(`${key}: ${tokens[key]} 缺少时间单位`);
      }
    }
    if (norm(tokens['--ex-stagger'] || '') !== `${EXPECTED_STAGGER}ms`) tokenHits.push(`--ex-stagger: ${tokens['--ex-stagger'] || '缺失'} ≠ ${EXPECTED_STAGGER}ms`);
    for (const [name, arr] of Object.entries(EXPECTED_CURVES)) {
      const key = `--ex-ease-${name}`;
      const want = `cubic-bezier(${arr.map((n) => String(n).replace(/^0\./, '.')).join(',')})`;
      if (!(key in tokens)) tokenHits.push(`缺少 ${key}`);
      else if (norm(tokens[key]) !== norm(want)) tokenHits.push(`${key}: ${tokens[key]} ≠ ${want}`);
    }
  } catch {
    tokenHits.push('expressive-tokens.css 不可读');
  }
  add('expressive-tokens.css 含 5 时长 + 1 错峰 + 3 曲线且取值固定', tokenHits);

  // 2. 隔离
  const isoHits = [];
  if (exists('expressive-tokens.css') && /--ui-[\w-]+\s*:/.test(read('expressive-tokens.css'))) isoHits.push('expressive-tokens.css 定义了 --ui-*（不得覆盖核心令牌）');
  for (const f of ['tokens.css', 'soft-card.css']) {
    if (exists(f) && /--ex-|expressive/i.test(read(f))) isoHits.push(`${f} 引用了表现层 --ex-* 或 expressive（核心层必须保持独立）`);
  }
  add('表现层与核心层互不覆盖（--ex-* 独立命名空间）', isoHits);

  // 3. 样式扫描
  const styleFiles = ['expressive.css'];
  for (const f of [
    'expressive/vendor/xiaxia/nav-label.html',
    'expressive/vendor/xiaxia/count-roll.html',
    'expressive/vendor/xiaxia/26-switch-glass.html',
    'expressive/vendor/xiaxia/27-progress-liquid.html',
    'expressive/vendor/xiaxia/35-like-neon.html',
    'expressive/vendor/xiaxia/38-count-flip.html',
  ]) if (exists(f)) styleFiles.push(f);
  const styleHits = [];
  for (const rel of styleFiles) {
    if (!exists(rel)) { styleHits.push(`${rel} 不存在`); continue; }
    const text = read(rel);
    styleHits.push(...scanExpressiveCss(text, { html: rel.endsWith('.html'), label: rel }));
  }
  add('expressive.css 与嵌入壳无写死颜色 / 圆角 / 字号 / 动效字面量 / z-index', styleHits);

  // 4. 作用域与减弱动态
  const scopeHits = [];
  try {
    const css = read('expressive.css');
    if (!css.includes('[data-surface="expressive"]')) scopeHits.push('expressive.css 缺少 [data-surface="expressive"] 作用域');
    if (!/prefers-reduced-motion:\s*reduce/.test(css)) scopeHits.push('expressive.css 缺少 prefers-reduced-motion: reduce 降级');
    if (!/animation:\s*none\s*!important/.test(css) || !/transition:\s*none\s*!important/.test(css)) scopeHits.push('减弱动态块需同时关闭 animation 与 transition');
  } catch {
    scopeHits.push('expressive.css 不可读');
  }
  add('表现层样式显式作用域 + 减弱动态降级', scopeHits);

  // 5. showcase 页面
  const showHits = [];
  try {
    const html = read('showcase.html');
    if (!/<html[^>]*data-surface="expressive"/.test(html)) showHits.push('showcase.html 未在 html 上启用 data-surface="expressive"');
    for (const css of ['tokens.css', 'soft-card.css', 'expressive-tokens.css', 'expressive.css']) {
      if (!html.includes(`href="${css}"`)) showHits.push(`showcase.html 未引入 ${css}`);
    }
    if (/(?:src|href)="https?:\/\//.test(html)) showHits.push('showcase.html 含外部 http(s) 资源引用（需保持离线自包含）');
    let m;
    const re = /<iframe[^>]*\ssrc="([^"]+)"/g;
    while ((m = re.exec(html))) {
      const srcPath = m[1].split(/[?#]/)[0];
      if (!exists(srcPath)) showHits.push(`showcase.html 的 iframe 源不存在：${m[1]}`);
    }
    const frames = [...html.matchAll(/<iframe[^>]*\ssrc="([^"]+)"/g)].map((x) => x[1]);
    if (!frames.some((s) => s.includes('dawnui/'))) showHits.push('showcase.html 未使用 DawnUI 现成组件');
    if (!frames.some((s) => s.includes('xiaxia/'))) showHits.push('showcase.html 未使用夏夏动效库现成组件');
  } catch {
    showHits.push('showcase.html 不可读');
  }
  add('showcase.html 显式启用、离线可用且引用现成组件', showHits);

  // 6. 许可保留
  const licHits = [];
  const dawnNotice = 'Required Notice: Copyright 2026 清晨方白晓 (Fang Baixiao in the morning)';
  if (!exists('expressive/vendor/dawnui/LICENSE.md') || !/PolyForm Noncommercial License 1\.0\.0/.test(read('expressive/vendor/dawnui/LICENSE.md'))) {
    licHits.push('缺少 DawnUI 的 LICENSE.md 或 PolyForm 文本');
  }
  if (exists('expressive/vendor/dawnui')) {
    const files = readdirSync(path.join(ROOT, 'expressive/vendor/dawnui')).filter((f) => f.endsWith('.html'));
    if (!files.length) licHits.push('expressive/vendor/dawnui 无组件');
    for (const f of files) {
      const t = read(`expressive/vendor/dawnui/${f}`);
      if (!t.includes(dawnNotice)) licHits.push(`${f} 缺少 Required Notice`);
      if (!t.includes('PolyForm Noncommercial License 1.0.0')) licHits.push(`${f} 缺少 PolyForm 许可声明`);
    }
  }
  if (!exists('expressive/vendor/xiaxia/LICENSE.txt') || !/MIT License/.test(read('expressive/vendor/xiaxia/LICENSE.txt'))) {
    licHits.push('expressive/vendor/xiaxia 缺少 MIT LICENSE.txt');
  }
  if (exists('expressive/vendor/xiaxia')) {
    for (const entry of readdirSync(path.join(ROOT, 'expressive/vendor/xiaxia'), { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const lic = `expressive/vendor/xiaxia/${entry.name}/LICENSE.txt`;
      if (!exists(lic) || !/MIT License/.test(read(lic))) licHits.push(`${lic} 缺失或不含 MIT License`);
    }
    const nordicDir = path.join(ROOT, 'expressive/vendor/xiaxia/nordic');
    if (exists('expressive/vendor/xiaxia/nordic')) {
      const files = readdirSync(nordicDir).filter((f) => f.endsWith('.html'));
      if (!files.length) licHits.push('expressive/vendor/xiaxia/nordic 无组件');
      for (const f of files) {
        const t = read(`expressive/vendor/xiaxia/nordic/${f}`);
        if (!t.includes('MIT License') || !t.includes('Copyright (c) 2026 夏夏的AI灵感')) licHits.push(`nordic/${f} 缺少 MIT 文件头`);
      }
    }
  }
  for (const f of [
    'expressive/vendor/xiaxia/nav-label/effect.js',
    'expressive/vendor/xiaxia/count-roll/effect.js',
    'expressive/vendor/xiaxia/26-switch-glass/effect.js',
    'expressive/vendor/xiaxia/27-progress-liquid/effect.js',
    'expressive/vendor/xiaxia/35-like-neon/effect.js',
    'expressive/vendor/xiaxia/38-count-flip/effect.js',
  ]) {
    if (!exists(f)) licHits.push(`缺少现成组件实现 ${f}`);
  }
  if (!exists('expressive/vendor/uiverse/LICENSE.txt') || !/MIT License/.test(read('expressive/vendor/uiverse/LICENSE.txt'))) {
    licHits.push('expressive/vendor/uiverse 缺少 MIT LICENSE.txt');
  }
  if (exists('expressive/vendor/uiverse')) {
    const files = readdirSync(path.join(ROOT, 'expressive/vendor/uiverse')).filter((f) => f.endsWith('.html'));
    if (!files.length) licHits.push('expressive/vendor/uiverse 无组件');
    for (const f of files) {
      const t = read(`expressive/vendor/uiverse/${f}`);
      if (!t.includes('From Uiverse.io by')) licHits.push(`uiverse/${f} 缺少原作者署名`);
      if (!t.includes('MIT')) licHits.push(`uiverse/${f} 缺少 MIT 标注`);
    }
  }
  if (!exists('THIRD-PARTY-NOTICES.md')) licHits.push('缺少 THIRD-PARTY-NOTICES.md');
  else {
    const n = read('THIRD-PARTY-NOTICES.md');
    for (const word of ['DawnUI', 'PolyForm Noncommercial', '夏夏', 'MIT', 'Stringers']) {
      if (!n.includes(word)) licHits.push(`THIRD-PARTY-NOTICES.md 未标注 ${word}`);
    }
  }
  add('上游组件保留许可与 Required Notice（DawnUI 非商业 / 夏夏 MIT / Uiverse MIT / Stringers MIT）', licHits);

  // 7. 安卓映射
  const ktHits = [];
  try {
    const kt = read('android/DSExpress.kt');
    const { dur, curves } = parseKtMotion(kt);
    for (const [name, ms] of Object.entries(EXPECTED_DURATIONS)) {
      if (dur[name] !== ms) ktHits.push(`DSExpressMotion.${name}: ${dur[name]} ≠ ${ms}`);
    }
    if (dur.stagger !== EXPECTED_STAGGER) ktHits.push(`DSExpressMotion.stagger: ${dur.stagger} ≠ ${EXPECTED_STAGGER}`);
    const curveKey = { glide: 'easeGlide', sweep: 'easeSweep', pop: 'easePop' };
    for (const [name, arr] of Object.entries(EXPECTED_CURVES)) {
      const got = curves[curveKey[name]];
      if (!got || got.length !== arr.length || got.some((n, i) => Math.abs(n - arr[i]) > 1e-6)) ktHits.push(`DSExpressMotion.${curveKey[name]} 与 --ex-ease-${name} 不一致`);
    }
    if (!/object\s+DSExpressSpring/.test(kt)) ktHits.push('缺少 object DSExpressSpring');
    const springs = parseKtSprings(kt);
    for (const [name, v] of Object.entries(EXPECTED_SPRINGS)) {
      if (Math.abs((springs[name] ?? NaN) - v) > 1e-6) ktHits.push(`DSExpressSpring.${name}: ${springs[name]} ≠ ${v}`);
    }
  } catch {
    ktHits.push('android/DSExpress.kt 不可读');
  }
  add('android/DSExpress.kt 与表现层时长 / 曲线 / 错峰 / 弹簧一致', ktHits);

  // 8. 文档入口
  const docHits = [];
  for (const f of ['DESIGN-EXPRESSIVE.md', 'references/expressive.md', 'THIRD-PARTY-NOTICES.md', 'expressive/vendor/README.md']) {
    if (!exists(f)) docHits.push(`缺少 ${f}`);
  }
  if (exists('showcase.html')) {
    const html = read('showcase.html');
    if (!html.includes('DESIGN-EXPRESSIVE.md')) docHits.push('showcase.html 未链接 DESIGN-EXPRESSIVE.md');
    if (!html.includes('references/expressive.md')) docHits.push('showcase.html 未链接 references/expressive.md');
  }
  add('表现层文档入口齐全', docHits);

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
