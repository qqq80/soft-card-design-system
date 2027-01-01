#!/usr/bin/env node
/**
 * check-presets.mjs — 主题预设层协议门禁（零依赖）。
 *
 * 守「换肤 / 正交预设叠加」的协议底线：
 *   1. 5 个可替换主色令牌在浅 / 深两套主题中齐备，且满足 WCAG AA（正文 4.5:1、图形 3:1）；
 *   2. 5 档时长单调递增，3 条曲线不变，45ms 错峰不进时长令牌；
 *   3. 默认零漂移：tokens.css 全部令牌在 index.html 内联与 #tokenCode 中逐条一致；
 *   4. 预设叠加时不覆盖 --ui-* 以外的命名空间、reduced-motion 收敛仍为 1ms；
 *   5. 协议文档入口（references/tokens.md › 主题预设层协议）齐备；
 *   6. 官方主题色预设（presets/*.css）：只覆盖主色系键（5 主色 + focus + heat-0..4）、
 *      浅深两块齐备，且叠加到默认令牌后 WCAG AA 全过。
 *
 * 用法：node scripts/check-presets.mjs [--json]   任一项失败退出码 1。
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTokensCss, loadIndexTokens } from './check-tokens.mjs';
import { PAIRS, contrast } from './contrast.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n?/g, '\n');

const MAIN_COLORS = ['--ui-primary', '--ui-primary-2', '--ui-primary-strong', '--ui-primary-soft', '--ui-on-primary'];
const DURS = ['--ui-dur-press', '--ui-dur-fast', '--ui-dur-base', '--ui-dur-slow', '--ui-dur-enter'];

function toSec(v) {
  const s = String(v).trim();
  if (s.endsWith('ms')) return parseFloat(s) / 1000;
  if (s.endsWith('s')) return parseFloat(s);
  return NaN;
}

export function run() {
  const checks = [];
  const add = (name, diffs) => checks.push({ name, ok: diffs.length === 0, detail: diffs });
  const t = loadTokensCss('tokens.css');

  // 1. 可替换主色齐备 + WCAG AA
  const diffs = [];
  for (const [theme, vars] of [['light', t.light], ['dark', t.dark]]) {
    for (const k of MAIN_COLORS) if (!vars[k]) diffs.push(`${theme} 缺少 ${k}`);
    for (const [fgKey, bgKey, min, use] of PAIRS) {
      if (!MAIN_COLORS.includes(fgKey) && !MAIN_COLORS.includes(bgKey)) continue;
      const fg = vars[fgKey];
      const bg = vars[bgKey];
      if (!fg || !bg) continue;
      const r = contrast(fg, bg);
      if (!Number.isFinite(r) || r < min) diffs.push(`${theme} ${fgKey}/${bgKey}（${use}）${r.toFixed(2)} < ${min}:1`);
    }
  }
  add('5 主色齐备且满足 WCAG AA（浅 / 深）', diffs);

  // 2. 时长单调递增 + 3 曲线 + 45ms 错峰不入时长
  const md = [];
  const secs = DURS.map((k) => toSec(t.light[k]));
  if (secs.some((n) => !Number.isFinite(n))) md.push('时长令牌缺失或格式错误');
  else for (let i = 1; i < secs.length; i++) if (secs[i] <= secs[i - 1]) md.push(`${DURS[i]} 未大于 ${DURS[i - 1]}`);
  const curves = Object.keys(t.light).filter((k) => k.startsWith('--ui-ease-'));
  if (curves.length !== 3) md.push(`曲线数量 ${curves.length} ≠ 3`);
  if (Object.keys(t.light).filter((k) => k.startsWith('--ui-dur-')).length !== 5) md.push('时长档数量 ≠ 5');
  if (Object.keys(t.light).some((k) => /stagger|delay/.test(k))) md.push('错峰 / 延迟不得写入 --ui-* 令牌');
  add('5 档时长单调递增、3 曲线、45ms 错峰不入令牌', md);

  // 3. 默认零漂移
  const idx = loadIndexTokens(read('index.html'));
  const dd = [];
  for (const group of ['light', 'dark', 'bigfont']) {
    for (const [k, v] of Object.entries(t[group])) {
      if (idx.inline[group][k] !== v) dd.push(`index.html 内联 ${group}.${k} ≠ tokens.css`);
      if (idx.code[group][k] !== v) dd.push(`#tokenCode ${group}.${k} ≠ tokens.css`);
    }
  }
  add('默认预设零漂移（tokens.css ↔ index.html ↔ #tokenCode）', dd);

  // 4. 减弱动态收敛条款与协议文档
  const doc = read('references/tokens.md');
  const ed = [];
  if (!doc.includes('## 主题预设层协议')) ed.push('references/tokens.md 缺少「主题预设层协议」');
  for (const kw of ['默认预设必须是空覆盖', 'WCAG AA', '单调递增', '1ms', '显式声明']) {
    if (!doc.includes(kw)) ed.push(`references/tokens.md 缺少协议要点「${kw}」`);
  }
  add('预设协议文档与 reduced-motion 收敛条款齐备', ed);

  // 5. 官方主题色预设（presets/*.css）：键合规 + 浅深齐备 + WCAG AA
  const pd = [];
  const ALLOWED = new Set([...MAIN_COLORS, '--ui-focus', '--ui-heat-0', '--ui-heat-1', '--ui-heat-2', '--ui-heat-3', '--ui-heat-4']);
  const presetsDir = path.join(ROOT, 'presets');
  const files = existsSync(presetsDir) ? readdirSync(presetsDir).filter((f) => f.endsWith('.css')).sort() : [];
  if (files.length === 0) pd.push('presets/ 下没有预设文件（官方预设色板缺失）');
  const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const f of files) {
    const src = strip(read(path.join('presets', f)));
    const slug = f.replace(/\.css$/, '');
    const pick = (sel) => {
      const i = src.indexOf(sel);
      if (i < 0) return {};
      const start = src.indexOf('{', i);
      const end = src.indexOf('}', start);
      const out = {};
      for (const m of src.slice(start + 1, end).matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) out[`--${m[1]}`] = m[2].trim();
      return out;
    };
    const light = pick(`[data-accent="${slug}"]`);
    const dark = pick(`[data-accent="${slug}"][data-theme="dark"]`);
    if (Object.keys(light).length === 0) pd.push(`${f} 缺少浅色块 [data-accent="${slug}"]`);
    if (Object.keys(dark).length === 0) pd.push(`${f} 缺少深色块 [data-accent="${slug}"][data-theme="dark"]`);
    for (const [theme, vars] of [['light', light], ['dark', dark]]) {
      const bad = Object.keys(vars).filter((k) => !ALLOWED.has(k));
      if (bad.length) pd.push(`${f} ${theme} 覆盖了非主色系键：${bad.join(' ')}`);
      const missing = [...ALLOWED].filter((k) => !vars[k]);
      if (missing.length) pd.push(`${f} ${theme} 缺少键：${missing.join(' ')}`);
      const merged = { ...t[theme], ...vars };
      for (const [fgKey, bgKey, min, use] of PAIRS) {
        if (!ALLOWED.has(fgKey) && !ALLOWED.has(bgKey)) continue;
        const fg = merged[fgKey];
        const bg = merged[bgKey];
        if (!fg || !bg) continue;
        const r = contrast(fg, bg);
        if (!Number.isFinite(r) || r < min) pd.push(`${f} ${theme} ${fgKey}/${bgKey}（${use}）${r.toFixed(2)} < ${min}:1`);
      }
    }
  }
  add(`官方主题色预设键合规且满足 WCAG AA（${files.length} 套）`, pd);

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
