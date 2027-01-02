#!/usr/bin/env node
/**
 * audit.mjs — 对外部项目的启发式代码审计（零依赖）。
 *
 * 用法：node scripts/audit.mjs <文件...> [--strict]
 *   --strict  P1 也视为失败（默认只有 P0 导致退出码 1）
 *
 * 检查项（启发式，结论需人工复核）：
 *   P0  写死颜色（hex / rgb / hsl；meta theme-color 例外，浏览器不解析 var()）
 *   P0  font-size < 12px（底栏标签 11px 例外，会单独标注）
 *   P0  animation / transition 存在但未处理 prefers-reduced-motion
 *   P1  无限循环动画（loading / spinner / skeleton 等关键词行除外）
 *   P1  outline: none / 0 且没有 :focus-visible 替代
 *   P1  玻璃模糊（backdrop-filter）出现在疑似普通内容类中
 *   P1  JS  setTimeout / setInterval 裸写毫秒数（不读 --ui-dur-*）
 *   P1  JS  requestAnimationFrame 与 performance.now() 混用（WebView 时钟分叉风险）
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONSTRAINTS } from './constraints.mjs';

const MIN_FONT = CONSTRAINTS.typography.minFontPx;
const LABEL_FONT = CONSTRAINTS.typography.tabbarLabelPx;

/** 返回 findings 数组；供 CLI 与自测共用 */
export function analyze(text, file = '<input>') {
  const findings = [];
  const lines = text.split('\n');
  const hasMotion = /animation\s*:|transition\s*:/.test(text);
  const hasReduced = /prefers-reduced-motion|data-motion\s*=\s*["']reduce["']/.test(text);
  const hasOutlineNone = /outline\s*:\s*(none|0)\b/.test(text);
  const hasFocusVisible = /:focus-visible/.test(text);

  if (hasMotion && !hasReduced) {
    findings.push({
      level: 'P0', file, line: 0, rule: '减弱动态',
      msg: '存在 animation / transition，但全文没有 @media (prefers-reduced-motion: reduce)',
      fix: '加入 references/motion.md › 减弱动态 的媒体查询',
    });
  }
  if (hasOutlineNone && !hasFocusVisible) {
    findings.push({
      level: 'P1', file, line: 0, rule: '焦点可见',
      msg: '使用了 outline: none / 0，但全文没有 :focus-visible 替代样式',
      fix: '保留 :focus-visible { outline: 2px solid var(--ui-focus); outline-offset: 2px; }',
    });
  }

  // JS 计时与时钟（启发式）
  const hasRaf = /\brequestAnimationFrame\s*\(/.test(text);
  const hasPerfNow = /\bperformance\.now\s*\(/.test(text);
  if (hasRaf && hasPerfNow) {
    findings.push({
      level: 'P1', file, line: 0, rule: '动效时钟',
      msg: '同时出现 requestAnimationFrame 与 performance.now()，在 WebView 中两者时钟起点可能不同',
      fix: '补间统一用 performance.now() 计算 t，不要把 rAF 回调时间戳与 performance.now() 混用（见 references/android.md）',
    });
  }

  lines.forEach((raw, idx) => {
    const line = idx + 1;
    const t = raw.trim();
    if (!t || t.startsWith('/*') || t.startsWith('*') || t.startsWith('//')) return;

    // 写死颜色（令牌定义行与 meta theme-color 除外：meta content 不解析 CSS 变量）
    const themeMetaLine = /<meta\b[^>]*name=["']theme-color["']|meta\[?name=["']?theme-color["']?\]?/i.test(raw);
    if (!/^\s*--[\w-]+\s*:/.test(raw) && !themeMetaLine) {
      const hex = raw.match(/#[0-9a-fA-F]{3,8}\b/g);
      if (hex && !/href="#|xlink:href="#|url\(#/.test(raw)) {
        findings.push({
          level: 'P0', file, line, rule: '写死颜色',
          msg: `出现颜色字面量 ${[...new Set(hex)].join(', ')}`,
          fix: '改用 var(--ui-*) 或 color-mix(); 颜色只在 tokens.css 里定义',
        });
      }
      const fn = raw.match(/\b(?:rgba?|hsla?)\s*\(/);
      if (fn) {
        findings.push({
          level: 'P0', file, line, rule: '写死颜色',
          msg: `出现 ${fn[0]}…) 颜色函数`,
          fix: '改用 var(--ui-*) 或 color-mix(in srgb, var(--ui-ink) 12%, transparent)',
        });
      }
    }

    // 小字号
    const fs = raw.match(/font-size\s*:\s*([\d.]+)px/);
    if (fs && Number(fs[1]) < MIN_FONT) {
      const is11 = Number(fs[1]) === LABEL_FONT;
      findings.push({
        level: is11 ? 'P1' : 'P0', file, line, rule: '最小字号',
        msg: `font-size: ${fs[1]}px 小于 ${MIN_FONT}px${is11 ? `（仅底栏标签允许 ${LABEL_FONT}px，请确认上下文）` : ''}`,
        fix: `正文级文字 ≥ ${MIN_FONT}px；仅底栏标签可用 ${LABEL_FONT}px`,
      });
    }

    // 无限循环
    if (/\binfinite\b/.test(raw) && !/load|spin|progress|skeleton|busy|shimmer|blink/i.test(raw)) {
      findings.push({
        level: 'P1', file, line, rule: '循环动画',
        msg: '出现无限循环动画（非加载类）',
        fix: '装饰性循环动画移除；加载指示保留并受 prefers-reduced-motion 控制',
      });
    }

    // 玻璃模糊用于普通内容
    if (/backdrop-filter\s*:/.test(raw) && /(^|\.|-)card\b|content|list\b|\.row\b/.test(raw)) {
      findings.push({
        level: 'P1', file, line, rule: '玻璃模糊',
        msg: '疑似在卡片 / 内容上使用 backdrop-filter',
        fix: '玻璃只用于悬浮层（底栏、顶栏胶囊、弹层遮罩）；卡片用纯 surface',
      });
    }

    // JS 裸写计时（忽略 0 / 16 / 1ms 等帧与降级用途）
    const timer = raw.match(/\bset(?:Timeout|Interval)\s*\([^,]+,\s*(\d{2,5})\s*\)/);
    if (timer && Number(timer[1]) >= 20) {
      findings.push({
        level: 'P1', file, line, rule: 'JS 计时跟令牌',
        msg: `setTimeout / setInterval 裸写 ${timer[1]}ms`,
        fix: '从 getComputedStyle 读 --ui-dur-* 或由 transitionend / animationend 驱动（见 references/motion.md）',
      });
    }
  });

  return findings;
}

/** 问题指纹：不带行号（行号会随编辑漂移），按出现次数与基线比较。 */
export function fingerprint(f) {
  return `${f.level}|${f.rule}|${f.msg}`;
}

export function countByFingerprint(findings) {
  const counts = {};
  for (const f of findings) {
    const k = fingerprint(f);
    counts[k] = (counts[k] || 0) + 1;
  }
  return counts;
}

/**
 * 与基线对比：只把超出基线次数的同类问题视为新增。
 * baseline 形如 { generatedAt, counts: { "<指纹>": n } }。
 */
export function diffBaseline(findings, baseline) {
  const base = (baseline && baseline.counts) || {};
  const seen = {};
  const fresh = [];
  for (const f of findings) {
    const k = fingerprint(f);
    seen[k] = (seen[k] || 0) + 1;
    if (seen[k] > (base[k] || 0)) fresh.push(f);
  }
  let resolved = 0;
  for (const [k, n] of Object.entries(base)) resolved += Math.max(0, n - (seen[k] || 0));
  return { fresh, baselined: findings.length - fresh.length, resolved };
}

function main() {
  const argv = process.argv.slice(2);
  const files = [];
  let strict = false;
  let baselinePath;
  let writeBaselinePath;
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--strict') strict = true;
    else if (a === '--baseline') baselinePath = argv[++i];
    else if (a === '--write-baseline') writeBaselinePath = argv[++i];
    else if (a.startsWith('--')) console.error(`忽略未知参数 ${a}`);
    else files.push(a);
  }

  if (!files.length) {
    console.error('用法：node scripts/audit.mjs <文件...> [--strict] [--baseline <json>] [--write-baseline <json>]');
    process.exit(2);
  }

  const findings = [];
  for (const file of files) {
    let text;
    try {
      text = readFileSync(file, 'utf8');
    } catch {
      findings.push({ level: 'P0', file, line: 0, rule: '读取文件', msg: '文件不存在或不可读' });
      continue;
    }
    findings.push(...analyze(text, file));
  }

  if (writeBaselinePath) {
    const payload = { generatedAt: new Date().toISOString(), counts: countByFingerprint(findings) };
    writeFileSync(writeBaselinePath, JSON.stringify(payload, null, 2) + '\n');
    console.log(`已写入基线：${writeBaselinePath}（${findings.length} 条提示）`);
    process.exit(0);
  }

  let considered = findings;
  let diff = null;
  if (baselinePath) {
    let base;
    try {
      base = JSON.parse(readFileSync(baselinePath, 'utf8'));
    } catch {
      console.error(`基线文件不可读：${baselinePath}（可先用 --write-baseline 生成）`);
      process.exit(2);
    }
    diff = diffBaseline(findings, base);
    considered = diff.fresh;
  }

  const bad = considered.filter((f) => (strict ? f.level === 'P0' || f.level === 'P1' : f.level === 'P0'));
  for (const f of considered) {
    console.log(`${f.level}  ${f.file}${f.line ? ':' + f.line : ''}  [${f.rule}] ${f.msg}`);
    if (f.fix) console.log(`     修复：${f.fix}`);
  }
  console.log(`\n${files.length} 个文件，${findings.length} 条提示（${findings.filter((f) => f.level === 'P0').length} 条 P0）· 启发式结果，请人工复核`);
  if (diff) {
    console.log(`对比基线：新增 ${diff.fresh.length} 条，基线内 ${diff.baselined} 条${diff.resolved ? `，已消除 ${diff.resolved} 条` : ''}`);
  }
  process.exit(bad.length ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
