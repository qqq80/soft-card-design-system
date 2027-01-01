#!/usr/bin/env node
/**
 * apply-preset.mjs — 把官方主题色预设静态烘焙进项目（零依赖）。
 *
 * 默认主题（雾靛蓝 indigo）写在 tokens.css / index.html / android/DSTheme.kt 里；
 * 想换一套强调色时，本脚本把 presets/<slug>.css 的主色系值同步写进这三处，
 * 烘焙后 `node scripts/check-presets.mjs` 的默认零漂移与 WCAG AA 仍然全绿。
 * 运行时叠加（不改文件）见 references/tokens.md › 官方主题色预设。
 *
 * 用法：
 *   node scripts/apply-preset.mjs --list            列出全部可选预设
 *   node scripts/apply-preset.mjs --set terracotta  烘焙指定预设（写三处文件）
 *   node scripts/apply-preset.mjs --reset           恢复默认（雾靛蓝）
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// 默认主题（雾靛蓝 indigo）：--reset 时的还原值，与 tokens.css 保持一致
const DEFAULT = {
  light: {
    '--ui-primary': '#3E7CB1', '--ui-primary-2': '#7FA9D1', '--ui-primary-strong': '#2A5D8F',
    '--ui-primary-soft': '#E3EDF6', '--ui-on-primary': '#FFFFFF', '--ui-focus': '#2A5D8F',
    '--ui-heat-0': '#EEF1F4', '--ui-heat-1': '#D7E4EF', '--ui-heat-2': '#B3CCE2',
    '--ui-heat-3': '#7FA9D1', '--ui-heat-4': '#2A5D8F',
  },
  dark: {
    '--ui-primary': '#8CBCDF', '--ui-primary-2': '#A9CFE9', '--ui-primary-strong': '#8CBCDF',
    '--ui-primary-soft': '#1C2C3A', '--ui-on-primary': '#0A1420', '--ui-focus': '#A9CFE9',
    '--ui-heat-0': '#20242A', '--ui-heat-1': '#263442', '--ui-heat-2': '#2E4860',
    '--ui-heat-3': '#3E6C95', '--ui-heat-4': '#8CBCDF',
  },
};

const KT_MAP = [ // tokens.css 键 → DSTheme.kt 属性（浅色 DSColorLight / 深色 DSColorDark）
  ['--ui-primary', 'primary'], ['--ui-primary-2', 'primary2'], ['--ui-primary-strong', 'primaryStrong'],
  ['--ui-primary-soft', 'primarySoft'], ['--ui-on-primary', 'onPrimary'], ['--ui-focus', 'focus'],
  ['--ui-heat-0', 'heat0'], ['--ui-heat-1', 'heat1'], ['--ui-heat-2', 'heat2'],
  ['--ui-heat-3', 'heat3'], ['--ui-heat-4', 'heat4'],
];

function listPresets() {
  const dir = path.join(ROOT, 'presets');
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.css')).sort()
    .map((f) => f.replace(/\.css$/, ''));
}

// 从预设 CSS 提取浅 / 深两块覆盖值
function parsePreset(slug) {
  const file = path.join(ROOT, 'presets', `${slug}.css`);
  const src = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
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
  if (!light['--ui-primary'] || !dark['--ui-primary']) {
    throw new Error(`预设 presets/${slug}.css 缺少浅色或深色块`);
  }
  return { light, dark };
}

// 按块作用域替换：tokens.css / index.html 内联 / #tokenCode 都有 :root 与
// [data-theme="dark"] 两个令牌块（可能各出现多次），只在对应块内改值，互不串块
function replaceBlocks(text, blockSel, values) {
  const re = new RegExp(`${blockSel}\\s*\\{[^}]*\\}`, 'g');
  let hits = 0;
  const out = text.replace(re, (block) => {
    hits++;
    for (const [k, v] of Object.entries(values)) {
      const kv = new RegExp(`(${k}\\s*:\\s*)[^;\\s]+`, 'g');
      if (!kv.test(block)) throw new Error(`块 ${blockSel} 缺少 ${k}，拒绝部分烘焙`);
      block = block.replace(kv, `$1${v.toUpperCase()}`);
    }
    return block;
  });
  if (hits === 0) throw new Error(`目标文件找不到块 ${blockSel}`);
  return out;
}

// references/tokens.md 颜色表：| `--ui-key` | `#LIGHT` | `#DARK` | 描述 |
function mdSetVars(text, light, dark) {
  let out = text;
  for (const [cssKey] of KT_MAP) {
    const l = light[cssKey];
    const d = dark[cssKey];
    if (!l || !d) continue;
    const re = new RegExp(`(\\| \\\`${cssKey}\\\` \\| \\\`)(#[0-9A-Fa-f]{6})(\\\` \\| \\\`)(#[0-9A-Fa-f]{6})`, 'g');
    if (!re.test(out)) continue; // 文档颜色表没有该键的行就跳过
    out = out.replace(re, `$1${l.toUpperCase()}$3${d.toUpperCase()}`);
  }
  return out;
}

function ktSetVars(text, values, objectName) {
  // 只在指定 object（DSColorLight / DSColorDark）范围内替换
  const objStart = text.indexOf(`object ${objectName}`);
  const objEnd = text.indexOf('\n}', objStart);
  let seg = text.slice(objStart, objEnd);
  for (const [cssKey, prop] of KT_MAP) {
    const v = values[cssKey];
    if (!v) continue;
    const re = new RegExp(`(override val ${prop} = Color\\(0xFF)[0-9A-Fa-f]{6}(\\))`);
    if (!re.test(seg)) throw new Error(`DSTheme.kt ${objectName} 缺少 ${prop}，拒绝部分烘焙`);
    seg = seg.replace(re, `$1${v.slice(1).toUpperCase()}$2`);
  }
  return text.slice(0, objStart) + seg + text.slice(objEnd);
}

function bake(slug, values) {
  const targets = ['tokens.css', 'index.html', 'android/DSTheme.kt', 'references/tokens.md'];
  for (const rel of targets) {
    const file = path.join(ROOT, rel);
    let text = readFileSync(file, 'utf8');
    if (rel === 'android/DSTheme.kt') {
      text = ktSetVars(text, values.light, 'DSColorLight');
      text = ktSetVars(text, values.dark, 'DSColorDark');
    } else if (rel === 'references/tokens.md') {
      text = mdSetVars(text, values.light, values.dark);
    } else {
      text = replaceBlocks(text, ':root', values.light);
      text = replaceBlocks(text, '\\[data-theme="dark"\\]', values.dark);
    }
    writeFileSync(file, text);
    console.log(`  已写入 ${rel}`);
  }
  console.log(`\n完成：主题已烘焙为「${slug}」。复检：node scripts/check-presets.mjs && node scripts/contrast.mjs && node scripts/check-android.mjs`);
}

function arg(name) {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
}

const has = (n) => process.argv.includes(n);
if (has('--list')) {
  console.log('可选预设（默认雾靛蓝，不入 presets/）：\n');
  for (const s of listPresets()) {
    const head = readFileSync(path.join(ROOT, 'presets', `${s}.css`), 'utf8').split('\n').find((l) => l.includes('气质')) || '';
    console.log(`  ${s.padEnd(12)} ${(head.match(/气质：(.*)$/) || [])[1] || ''}`);
  }
  console.log('\n烘焙：node scripts/apply-preset.mjs --set <slug>　恢复默认：--reset');
} else if (has('--reset')) {
  bake('indigo（默认雾靛蓝）', DEFAULT);
} else if (has('--set')) {
  const slug = arg('--set');
  if (!slug || !existsSync(path.join(ROOT, 'presets', `${slug}.css`))) {
    console.error(`未找到预设：${slug}（先 --list 查看）`);
    process.exit(2);
  }
  bake(slug, parsePreset(slug));
} else {
  console.error('用法：node scripts/apply-preset.mjs --list | --set <slug> | --reset');
  process.exit(2);
}
