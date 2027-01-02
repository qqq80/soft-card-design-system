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
 *   P0  HTML 的 data-ds-layer 与 window.DS_LAYERS 叠层清单不一致（漏登记 / 幽灵登记）
 *   P0  页面有可打开层特征但没有任何叠层登记
 *   P0  页面有 DS_LAYERS 但缺 window.dsNotifyBack()（A7 叠层变化未通知壳同步）
 *   P0  壳没有调用 window.dsBack()（返回键没接页面，直接 finish / 退出）
 *   P0  壳调用了自定义返回接口名，不是 dsBack
 *   P0  壳未就绪时默认返回 false 直接退出，或缺少 'pending' + pageReady 就绪保护（A7）
 *   P0  壳只有 onPageFinished 同步拦截态，缺 dsBackBridge.sync() 页内同步入口（A7）
 *   P1  页面有 dsBack 但全文没有 return true（可能永远返回 false 直接退出）
 *   P1  有叠层清单但缺 window.dsCanGoBack()，或壳未由它派生 isEnabled
 *   P1  壳调用了 dsBack 但没有对 true 的判断（可能无论返回值都退出）
 *
 * 用法：
 *   node scripts/check-backkey.mjs <页面.html> [--shell <MainActivity.java|kt>] [--json]
 *   任一条 P0 退出码 1。
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractLayerManifest, hasOverlayFeature } from './ds-layers.mjs';

const PAGE_BACK_DEF = /(?:window\.dsBack\s*=|function\s+dsBack\s*\()/;
const CUSTOM_BACK = /\bwindow\.(_*[A-Za-z]*Back)\b/g;
const ALLOWED_BACK = new Set(['dsBack', 'dsCanGoBack', 'dsNotifyBack']);

function customNames(text) {
  const names = new Set();
  let m;
  CUSTOM_BACK.lastIndex = 0;
  while ((m = CUSTOM_BACK.exec(text))) {
    if (!ALLOWED_BACK.has(m[1])) names.add(m[1]);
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

  // A4 唯一叠层清单交叉校验（与 check-hierarchy.mjs 共用 ds-layers.mjs）
  const manifest = extractLayerManifest(text);
  for (const id of manifest.missingInDeclared) {
    findings.push({
      level: 'P0', rule: '叠层漏登记',
      msg: `HTML 标了 data-ds-layer="${id}"，但 window.DS_LAYERS 未登记`,
      fix: '按 references/android.md › 返回键约定 A4 把该层按后进先出顺序加进 DS_LAYERS，并补逐层回归',
    });
  }
  for (const id of manifest.missingInDom) {
    findings.push({
      level: 'P0', rule: '幽灵叠层',
      msg: `window.DS_LAYERS 登记了 "${id}"，但 HTML 中没有对应 data-ds-layer`,
      fix: '给该层最外层元素补 data-ds-layer="<id>"，或从清单移除',
    });
  }
  if (hasOverlayFeature(text) && manifest.dom.length === 0 && manifest.declared.length === 0) {
    findings.push({
      level: 'P0', rule: '叠层无清单',
      msg: '页面存在可打开层特征但没有任何叠层登记',
      fix: '所有可打开层标 data-ds-layer 并集中登记到 window.DS_LAYERS',
    });
  }
  if (manifest.declared.length && !/\bdsCanGoBack\b/.test(text)) {
    findings.push({
      level: 'P1', rule: '拦截态派生',
      msg: '有 DS_LAYERS 但缺 window.dsCanGoBack()',
      fix: '用 DS_LAYERS.some(isOpen) 派生 dsCanGoBack，供壳侧 backCallback.isEnabled 同步',
    });
  }
  if (manifest.declared.length && !/\bwindow\.dsNotifyBack\s*=/.test(text)) {
    findings.push({
      level: 'P0', rule: '拦截态通知',
      msg: '有 DS_LAYERS 但缺 window.dsNotifyBack()，页内换页 / 浮层开关时壳无法同步返回拦截态',
      fix: '按 references/android.md › 返回键约定 A7 定义 window.dsNotifyBack() 转发到 window.dsBackBridge.sync()，并在每次叠层开关 / 切页后调用',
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
  if (callsDsBack && !/\bdsCanGoBack\b/.test(text)) {
    findings.push({
      level: 'P1', rule: '壳拦截态派生',
      msg: '壳调用了 dsBack 但未由 window.dsCanGoBack() 派生 backCallback.isEnabled',
      fix: '每次页内跳转 / 浮层开关 / 页面加载后同步 isEnabled = Boolean(window.dsCanGoBack())，避免双栈漂移',
    });
  }
  // A7 就绪保护：脚本未就绪时缺省返回 false 会让冷启动按返回直接退出应用
  if (callsDsBack && /window\.dsBack\s*\?\s*String\(window\.dsBack\(\)\)\s*:\s*['"](?:false|null|0)['"]/.test(text)) {
    findings.push({
      level: 'P0', rule: '就绪哨兵',
      msg: '壳在 window.dsBack 未定义时缺省返回 false，页面加载竞态期间按返回会直接退出',
      fix: '按 references/android.md › 返回键约定 A7 改为缺省返回 \'pending\'（未就绪不消费也不退出）',
    });
  }
  const hasReadyGuard = /['"]pending['"]/.test(text) && /\b(pageReady|isPageReady|isReady)\b/.test(text);
  if (callsDsBack && /\bfinish\s*\(/.test(text) && !hasReadyGuard) {
    findings.push({
      level: 'P0', rule: '就绪保护',
      msg: '壳调用 dsBack 后直接 finish()，缺少 \'pending\' 哨兵与 pageReady 就绪判定',
      fix: '只有结果为 "true" 才消费、"false" 且 pageReady 才 finish()；\'pending\' / 异常 / 未就绪忽略本次返回',
    });
  }
  // A7 同步时机：onPageFinished 不覆盖 SPA 换页与浮层开关，必须暴露 dsBackBridge.sync()
  const hasBridge = /addJavascriptInterface\s*\([^;\n]*['"]dsBackBridge['"]/.test(text)
    && /@JavascriptInterface/.test(text)
    && /\bsync\s*\(/.test(text);
  const syncCalls = (text.match(/\bsyncBackEnabled\s*\(/g) || []).length;
  if (callsDsBack && (!hasBridge || syncCalls < 2)) {
    findings.push({
      level: 'P0', rule: '拦截态同步时机',
      msg: '壳缺少 dsBackBridge.sync() 页内同步入口，仅在 onPageFinished 同步 isEnabled 会在 SPA 换页 / 浮层开关后失步',
      fix: '按 references/android.md › 返回键约定 A7 用 addJavascriptInterface 暴露 dsBackBridge.sync()，回调 web.post { syncBackEnabled() }，页面在叠层 / 换页变化后调用 window.dsNotifyBack()',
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
