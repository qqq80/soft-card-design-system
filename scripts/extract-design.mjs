#!/usr/bin/env node
/**
 * extract-design.mjs — 从任意前端项目的源码反向抽取「设计系统草稿」（零依赖）。
 *
 * 用法：
 *   node scripts/extract-design.mjs <项目目录 | 单个文件> [--out DESIGN.extracted.md] [--json]
 *
 * 只读源码，不构建、不渲染、不联网；查不到的值明确写「未识别（unknown）」，不编造。
 * 产出是可交给 AI 或人继续整理的 DESIGN.md 草稿：颜色 / 字体 / 字号 / 圆角 / 动效 / 断点，
 * 末尾附「与柔和卡片令牌的映射建议」。这是给已有项目「接入或审计前摸底」用的，不是评审结论。
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'out', '.next', '.nuxt', 'coverage', '.cache', 'vendor', '.codebuddy']);
const EXT = new Set(['.css', '.html', '.htm', '.js', '.jsx', '.ts', '.tsx', '.mjs', '.vue', '.svelte']);
const MAX_BYTES = 600 * 1024;
const MAX_FILES = 400;

export function collectSources(root) {
  const sources = [];
  const walk = (dir) => {
    if (sources.length >= MAX_FILES) return;
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (sources.length >= MAX_FILES) return;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (SKIP_DIRS.has(e.name)) continue;
        walk(full);
      } else if (EXT.has(path.extname(e.name).toLowerCase())) {
        try {
          if (statSync(full).size > MAX_BYTES) continue;
          sources.push({ path: path.relative(root, full) || e.name, text: readFileSync(full, 'utf8') });
        } catch {
          /* 跳过不可读文件 */
        }
      }
    }
  };
  const st = statSync(root);
  if (st.isFile()) {
    sources.push({ path: path.basename(root), text: readFileSync(root, 'utf8') });
  } else {
    walk(root);
  }
  return sources;
}

function top(map, n = 16) {
  return Object.entries(map)
    .sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))
    .slice(0, n)
    .map(([value, count]) => ({ value, count }));
}

export function extractFromSources(sources) {
  const colors = {};
  const vars = {};
  const fonts = {};
  const fontSizes = {};
  const radii = {};
  const durations = {};
  const breakpoints = {};
  let reducedMotion = 0;
  let hardcodedHex = 0;

  for (const { text } of sources) {
    for (const m of text.matchAll(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)) {
      const hex = m[0].toUpperCase();
      if (hex.length === 4) continue;
      colors[hex] = (colors[hex] || 0) + 1;
      hardcodedHex += 1;
    }
    for (const m of text.matchAll(/(--[\w-]+)\s*:\s*([^;{}]+);/g)) {
      const raw = m[2].trim().replace(/\s+/g, ' ');
      vars[m[1]] = raw.length > 140 ? `${raw.slice(0, 139)}…` : raw;
    }
    for (const m of text.matchAll(/font-family\s*:\s*([^;{}]+)/g)) {
      const v = m[1].trim().replace(/\s+/g, ' ').slice(0, 80);
      fonts[v] = (fonts[v] || 0) + 1;
    }
    for (const m of text.matchAll(/font-size\s*:\s*([\d.]+)px/g)) {
      const v = `${Number(m[1])}px`;
      fontSizes[v] = (fontSizes[v] || 0) + 1;
    }
    for (const m of text.matchAll(/border-radius\s*:\s*([^;{}]+)/g)) {
      const v = m[1].trim().replace(/\s+/g, ' ').slice(0, 40);
      radii[v] = (radii[v] || 0) + 1;
    }
    for (const m of text.matchAll(/(?:transition|animation)(?:-duration)?\s*:\s*([^;{}]+)/g)) {
      for (const d of m[1].matchAll(/(\d*\.?\d+)(ms|s)\b/g)) {
        const ms = d[2] === 's' ? Math.round(Number(d[1]) * 1000) : Math.round(Number(d[1]));
        if (ms > 0 && ms <= 5000) durations[`${ms}ms`] = (durations[`${ms}ms`] || 0) + 1;
      }
    }
    for (const m of text.matchAll(/@media[^{]*\((?:max|min)-width\s*:\s*(\d+)px\)/g)) {
      breakpoints[`${m[1]}px`] = (breakpoints[`${m[1]}px`] || 0) + 1;
    }
    if (/prefers-reduced-motion/.test(text)) reducedMotion += 1;
  }

  return {
    files: sources.length,
    colors: top(colors, 20),
    vars: Object.entries(vars).slice(0, 40).map(([name, value]) => ({ name, value })),
    varCount: Object.keys(vars).length,
    fonts: top(fonts, 6),
    fontSizes: top(fontSizes, 12),
    radii: top(radii, 10),
    durations: top(durations, 10),
    breakpoints: top(breakpoints, 6),
    reducedMotionFiles: reducedMotion,
    hardcodedHex,
  };
}

const UNKNOWN = '未识别（unknown）';

function row(label, value) {
  return `| ${label} | ${String(value).replace(/\|/g, '\\|')} |`;
}

export function renderMarkdown(r, rootLabel = '<项目>') {
  const list = (arr) => (arr.length ? arr.map((x) => '`' + x.value + '`' + (x.count > 1 ? ` ×${x.count}` : '')).join('、') : UNKNOWN);
  const lines = [];
  lines.push(`# DESIGN.md 草稿（自动抽取）· ${rootLabel}`);
  lines.push('');
  lines.push(`> 扫描 ${r.files} 个源文件；只读取源码，不构建、不渲染、不联网。未找到的项标为「${UNKNOWN}」，未做任何推测。`);
  lines.push('> 这是给已有项目摸底用的草稿：请人工核对后再作为规范使用（本仓库规范入口见 `SKILL.md`）。');
  lines.push('');
  lines.push('## 颜色');
  lines.push('');
  lines.push('| 项 | 抽取值 |');
  lines.push('|---|---|');
  lines.push(row('高频颜色字面量', list(r.colors)));
  lines.push(row('硬编码颜色出现次数', r.hardcodedHex ? `${r.hardcodedHex} 次（越多越该迁到令牌）` : '0'));
  lines.push('');
  if (r.vars.length) {
    lines.push('### 已声明的 CSS 变量（前 40 条）');
    lines.push('');
    lines.push('| 变量 | 值 |');
    lines.push('|---|---|');
    for (const v of r.vars) lines.push(row('`' + v.name + '`', '`' + v.value + '`'));
    lines.push('');
    lines.push(`共 ${r.varCount} 个变量。`);
    lines.push('');
  } else {
    lines.push('### 已声明的 CSS 变量');
    lines.push('');
    lines.push(UNKNOWN);
    lines.push('');
  }
  lines.push('## 字体与字阶');
  lines.push('');
  lines.push('| 项 | 抽取值 |');
  lines.push('|---|---|');
  lines.push(row('font-family', list(r.fonts)));
  lines.push(row('font-size', list(r.fontSizes)));
  lines.push('');
  lines.push('## 形状与动效');
  lines.push('');
  lines.push('| 项 | 抽取值 |');
  lines.push('|---|---|');
  lines.push(row('border-radius', list(r.radii)));
  lines.push(row('动效时长', list(r.durations)));
  lines.push(row('断点', list(r.breakpoints)));
  lines.push(row('含 prefers-reduced-motion 的文件数', r.reducedMotionFiles ? `${r.reducedMotionFiles} 个` : '0（未处理减弱动态）'));
  lines.push('');
  lines.push('## 与柔和卡片令牌的映射建议');
  lines.push('');
  lines.push('| 抽取值 | 对应柔卡令牌 | 说明 |');
  lines.push('|---|---|---|');
  lines.push('| 最高频的界面背景色 | `--ui-bg` / `--ui-surface` | 浅灰底 + 纯白卡片；不要把主色铺成界面底 |');
  lines.push('| 最高频的强调色 | `--ui-primary-strong` / `--ui-primary` | 先跑 `node scripts/suggest-contrast.mjs` 确认对比度 ≥ 4.5:1 |');
  lines.push('| 圆角 | `--ui-radius-sm` 12 / `md` 16 / `lg` 28 / `full` 999 | 四档之外的值需收敛 |');
  lines.push('| 动效时长 | `--ui-dur-press` 100 / `fast` 200 / `base` 300 / `slow` 400 / `enter` 500 | 裸毫秒改为令牌 |');
  lines.push('| 字号 | `--ui-fs-*` 12–38 | 最小 12px；仅底栏标签允许 11px |');
  lines.push('');
  lines.push('## 下一步');
  lines.push('');
  lines.push('1. 跑 `node scripts/audit.mjs <文件...>` 看写死颜色、小字号、减弱动态等硬伤；');
  lines.push('2. 跑 `node scripts/contrast.mjs --fg <主色> --bg <背景>` 核对文字 / 图形对比度；');
  lines.push('3. 按 `references/tokens.md › 官方主题色预设` 选一套预设，或按「换主色的算法」换主色；');
  lines.push('4. 需要完整规范时，按 `SKILL.md` 路由到 `references/` 对应分册。');
  return lines.join('\n') + '\n';
}

function main() {
  const argv = process.argv.slice(2);
  const root = argv.find((a) => !a.startsWith('--') && argv[argv.indexOf(a) - 1] !== '--out');
  if (!root) {
    console.error('用法：node scripts/extract-design.mjs <项目目录 | 单个文件> [--out DESIGN.extracted.md] [--json]');
    process.exit(2);
  }
  let sources;
  try {
    sources = collectSources(path.resolve(root));
  } catch (e) {
    console.error(`无法读取：${root}（${e.message}）`);
    process.exit(2);
  }
  const report = extractFromSources(sources);
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }
  const md = renderMarkdown(report, path.basename(path.resolve(root)));
  const outIdx = argv.indexOf('--out');
  if (outIdx > 0 && argv[outIdx + 1]) {
    writeFileSync(argv[outIdx + 1], md);
    console.log(`已写入草稿：${argv[outIdx + 1]}（扫描 ${report.files} 个文件）`);
  } else {
    process.stdout.write(md);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
