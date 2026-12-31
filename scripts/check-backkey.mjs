#!/usr/bin/env node
/**
 * check-backkey.mjs — 安卓 WebView 壳「返回键契约」检查（零依赖，启发式）。
 *
 * 规范见 references/android.md › 返回键约定：页面只暴露 window.dsBack()，按叠层逐级返回；
 * 壳只调 dsBack，返回 "true" 才消费。改版重写页面时最容易把接口删掉 / 改名，
 * 壳收不到 true 就直接退出应用——这个脚本在出包前把这类问题拦下来。
 *
 * 检查项（结论需结合逐层回归测试复核）：
 *   P0  页面没有定义 window.dsBack()
 *   P0  页面用了自定义返回接口名（__yuejiBack、qxBack 等），没有统一到 dsBack
 *   P0  壳没有调用 window.dsBack()（返回键没接页面，直接 finish / 退出）
 *   P0  壳调用了自定义返回接口名，不是 dsBack
 *   P1  页面有 dsBack 但全文没有 return true（可能永远返回 false 直接退出）
 *   P1  壳调用了 dsBack 但没有对 true 的判断（可能无论返回值都退出）
 *
 * 用法：
 *   node scripts/check-backkey.mjs <页面.html> [--shell <MainActivity.java|kt>] [--json]
 *   任一条 P0 退出码 1。
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PAGE_BACK_DEF = /(?:window\.dsBack\s*=|function\s+dsBack\s*\()/;
const CUSTOM_BACK = /\bwindow\.(_*[A-Za-z]*Back)\b/g;

function customNames(text) {
  const names = new Set();
  let m;
  CUSTOM_BACK.lastIndex = 0;
  while ((m = CUSTOM_BACK.exec(text))) {
    if (m[1] !== 'dsBack') names.add(m[1]);
  }
  return [...names];
}

/** 检查页面 HTML 的返回键实现 */
export function inspectHtml(text) {
  const findings = [];
  const hasDsBack = PAGE_BACK_DEF.test(text);
  if (!hasDsBack) {
    findings.push({
      level: 'P0', rule: '返回键入口',
      msg: '页面没有定义 window.dsBack()',
      fix: '按 references/android.md › 返回键约定 实现 window.dsBack()：按叠层从最上层到最下层逐级返回，只有一级首页返回 false',
    });
  }
  for (const name of customNames(text)) {
    findings.push({
      level: 'P0', rule: '返回键命名',
      msg: `页面使用了自定义返回接口 window.${name}，不是 window.dsBack()`,
      fix: '统一改名为 window.dsBack()，壳同步只调用 dsBack；不要在改版时另起名字',
    });
  }
  if (hasDsBack && !/return\s+true/.test(text)) {
    findings.push({
      level: 'P1', rule: '返回键返回值',
      msg: '页面有 dsBack，但全文找不到 return true',
      fix: '叠层打开时 dsBack() 必须返回 true 表示已消费；只有一级首页才返回 false',
    });
  }
  return findings;
}

/** 检查原生壳对返回键的处理 */
export function inspectShell(text) {
  const findings = [];
  const callsDsBack = /\bdsBack\b/.test(text);
  if (!callsDsBack) {
    findings.push({
      level: 'P0', rule: '壳返回处理',
      msg: '壳没有调用 window.dsBack()，返回键会跳过页面层级直接退出',
      fix: '在 onBackPressed / OnBackPressedDispatcher 里 evaluateJavascript 调用 window.dsBack()，返回 "true" 才消费',
    });
  }
  for (const name of customNames(text)) {
    findings.push({
      level: 'P0', rule: '壳返回接口',
      msg: `壳调用了自定义返回接口 ${name}，不是 dsBack`,
      fix: '壳与页面统一走 window.dsBack()',
    });
  }
  if (callsDsBack && !/["']?true["']?|["']\\"true\\""/.test(text)) {
    findings.push({
      level: 'P1', rule: '壳返回值消费',
      msg: '壳调用了 dsBack，但没有看到对 true 的判断',
      fix: '只有 evaluateJavascript 回调结果是 "true"（或 true）时才消费返回，否则才退出',
    });
  }
  return findings;
}

function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const shellIdx = args.indexOf('--shell');
  const shellPath = shellIdx >= 0 ? args[shellIdx + 1] : '';
  const positional = args.filter((a, i) => !a.startsWith('--') && !(shellIdx >= 0 && i === shellIdx + 1));
  const pagePath = positional[0];
  if (!pagePath) {
    console.error('用法：node scripts/check-backkey.mjs <页面.html> [--shell <MainActivity.java|kt>] [--json]');
    process.exit(2);
  }

  const files = [];
  try {
    files.push({ file: pagePath, kind: 'page', text: readFileSync(pagePath, 'utf8') });
  } catch {
    files.push({ file: pagePath, kind: 'page', text: '', err: '文件不存在或不可读' });
  }
  if (shellIdx >= 0) {
    if (!shellPath) {
      console.error('--shell 后面缺少壳源码路径');
      process.exit(2);
    }
    try {
      files.push({ file: shellPath, kind: 'shell', text: readFileSync(shellPath, 'utf8') });
    } catch {
      files.push({ file: shellPath, kind: 'shell', text: '', err: '文件不存在或不可读' });
    }
  }

  const findings = [];
  for (const f of files) {
    if (f.err) {
      findings.push({ level: 'P0', file: f.file, rule: '读取文件', msg: f.err });
      continue;
    }
    const out = f.kind === 'page' ? inspectHtml(f.text) : inspectShell(f.text);
    for (const it of out) findings.push({ ...it, file: f.file });
  }

  if (json) {
    console.log(JSON.stringify({ ok: !findings.some((f) => f.level === 'P0'), findings }, null, 2));
  } else {
    for (const f of findings) {
      console.log(`${f.level}  ${f.file}  [${f.rule}] ${f.msg}`);
      if (f.fix) console.log(`     修复：${f.fix}`);
    }
    const p0 = findings.filter((f) => f.level === 'P0').length;
    console.log(`\n${findings.length} 条提示（${p0} 条 P0）· 启发式结果，叠层覆盖需再跑逐层返回回归`);
  }
  process.exit(findings.some((f) => f.level === 'P0') ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
