#!/usr/bin/env node
/**
 * check-semantics.mjs — 业务页「交互语义」门禁（零依赖，启发式）。
 *
 * 规范见 DESIGN.md › 两级收纳与语义骨架 B6 与 references/accessibility.md › 语义与状态。
 * 视觉令牌 / 层级骨架对齐了，不代表控件真的可用：AI 生成页常见 <div onclick> 冒充按钮、
 * 图标按钮没有可访问名、弹层缺 role="dialog"、步进器没同步 aria-valuenow。
 * 本脚本在出包前把「看着合规、读屏不可用」的页面拦下来。
 *
 * 检查项（结论需结合真实读屏 / 键盘复核）：
 *   P0  语义化交互元素：非 button/a 标签写 onclick，或 <a> 无 href 仅靠 onclick
 *   P0  role="button" 缺 tabindex="0" 或键盘处理
 *   P0  无可见文本的图标按钮缺 aria-label / aria-labelledby / title
 *   P0  弹层（aria-modal / role="dialog" / data-ds-layer）缺角色或可访问名
 *   P0  步进器（.sc-stepper / role="spinbutton"）缺 aria-valuenow / min / max
 *   P1  表单控件（input / textarea / select）缺标签或 aria-label（仅 placeholder 不算）
 *   P1  自定义控件状态：role="tab" 缺 aria-selected，非原生 role="switch" 缺 aria-checked
 *   P1  焦点顺序：正整数 tabindex，或 aria-hidden="true" 落在可聚焦原生控件上
 *
 * 用法：
 *   node scripts/check-semantics.mjs <页面.html> [更多页面.html] [--json]
 *   任一条 P0 退出码 1。
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const START_TAG = /<([a-zA-Z][\w-]*)\b([^>]*)>/g;
const NATIVE_INTERACTIVE = new Set(['button', 'a', 'input', 'select', 'textarea', 'summary', 'option']);
const ACCESSIBLE_NAME = /\b(?:aria-label|aria-labelledby|title)\s*=/i;

/** 去掉标签与注释，得到可见文本 */
function visibleText(html) {
  return html.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, '').replace(/&[a-z]+;|&#\d+;/gi, '').trim();
}

/** 取某开始标签对应的完整开闭标签片段（含内层），用于判断按钮可见文本 */
function elementSlice(text, startIdx, tag) {
  const openEnd = text.indexOf('>', startIdx);
  if (openEnd < 0) return text.slice(startIdx);
  const close = text.toLowerCase().indexOf(`</${tag.toLowerCase()}`, openEnd);
  return close < 0 ? text.slice(startIdx, openEnd + 1) : text.slice(startIdx, close);
}

/** 检查单个业务页的交互语义 */
export function inspectSemantics(text) {
  const findings = [];
  const add = (level, rule, msg, fix) => findings.push({ level, rule, msg, fix });
  const clean = text.replace(/<!--[\s\S]*?-->/g, (m) => ' '.repeat(m.length));
  const labelsByFor = new Set([...clean.matchAll(/<label\b[^>]*\bfor\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]));
  const wrappingLabels = [...clean.matchAll(/<label\b[^>]*>([\s\S]*?)<\/label>/gi)].map((lm) => ({
    start: lm.index, end: lm.index + lm[0].length, inner: lm[1],
  }));
  const idToTag = new Map();
  const tags = [];

  START_TAG.lastIndex = 0;
  let m;
  while ((m = START_TAG.exec(clean))) {
    const tag = m[1].toLowerCase();
    const attrs = m[2];
    const start = m.index;
    tags.push({ tag, attrs, start, end: START_TAG.lastIndex });
    const id = attrs.match(/\bid\s*=\s*["']([^"']+)["']/i)?.[1];
    if (id) idToTag.set(id, tag);
  }

  const scripts = [...clean.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join('\n');
  const hasKeyboardHandler = /\b(keydown|keypress|onkey|Enter\s*===|key\s*===|keyCode)\b/.test(clean);
  const syncsValueNow = /setAttribute\s*\(\s*['"]aria-valuenow['"]|\baria-valuenow\s*=(?!=)/.test(scripts);
  let hasStepper = false;
  const reported = new Set();

  for (const { tag, attrs, start } of tags) {
    const key = (rule, pos) => `${rule}:${pos}`;
    const report = (level, rule, msg, fix) => {
      if (reported.has(key(rule, start))) return;
      reported.add(key(rule, start));
      add(level, rule, msg, fix);
    };

    // P0 语义化交互元素（HTML 内联 onclick）
    if (/\bonclick\s*=/i.test(attrs)) {
      const isLinkWithoutHref = tag === 'a' && !/\bhref\s*=/i.test(attrs);
      if (!NATIVE_INTERACTIVE.has(tag) || isLinkWithoutHref) {
        report('P0', '语义化交互元素', `<${tag}> 直接绑 onclick（${isLinkWithoutHref ? '无 href 的伪链接' : '非原生交互标签'}）`,
          '改用 <button type="button"> 或带 href 的 <a>，原生获得键盘与读屏语义');
      }
    }

    // P0 role="button" 必须可聚焦且支持键盘
    if (/\brole\s*=\s*["']button["']/i.test(attrs)) {
      if (!/\btabindex\s*=\s*["']0["']/i.test(attrs) || !hasKeyboardHandler) {
        report('P0', 'role=button 可达性', `role="button" 元素缺 tabindex="0" 或 Enter / 空格键盘处理`,
          '自定义按钮补 tabindex="0" 与 keydown 的 Enter / 空格处理，优先直接用 <button type="button">');
      }
    }

    // P0 图标按钮必须有可访问名
    if (tag === 'button') {
      const inner = elementSlice(clean, start, 'button');
      const text = visibleText(inner.slice(inner.indexOf('>') + 1));
      if (!text && !ACCESSIBLE_NAME.test(attrs)) {
        report('P0', '图标按钮可访问名', '<button> 无可见文本且缺 aria-label / aria-labelledby / title',
          '给图标按钮补 aria-label（如「关闭」「删除」）；装饰图标另标 aria-hidden="true"');
      }
    }

    // P0 弹层角色与可访问名
    const isLayer = /\bdata-ds-layer\b/i.test(attrs) || /\baria-modal\s*=\s*["']true["']/i.test(attrs) || /\brole\s*=\s*["']dialog["']/i.test(attrs);
    if (isLayer) {
      if (!ACCESSIBLE_NAME.test(attrs)) {
        report('P0', '弹层可访问名', `可打开层 <${tag}> 缺 aria-label / aria-labelledby / title`,
          '给弹层标 role="dialog" + aria-modal="true" + aria-labelledby="<标题 id>"（或 aria-label）');
      }
      if (/\baria-modal\s*=\s*["']true["']/i.test(attrs) && !/\brole\s*=\s*["']dialog["']/i.test(attrs)) {
        report('P0', '弹层角色', `aria-modal="true" 的 <${tag}> 缺 role="dialog"`,
          '补 role="dialog"，让读屏按模态对话框朗读');
      }
    }

    // P0 步进器数值语义：容器 role="group"，数值属性落在内部 role="spinbutton" 输入上
    if (/\bsc-stepper\b/.test(attrs)) {
      hasStepper = true;
      if (!/\brole\s*=\s*["']group["']/i.test(attrs) || !ACCESSIBLE_NAME.test(attrs)) {
        report('P0', '步进器语义', `.sc-stepper 容器 <${tag}> 缺 role="group" 或 aria-label`,
          '容器标 role="group" + aria-label="生成数量"，内部输入标 role="spinbutton"');
      }
    }
    if (/\brole\s*=\s*["']spinbutton["']/i.test(attrs)) {
      hasStepper = true;
      if (!/\baria-valuenow\s*=/i.test(attrs) || !/\baria-valuemin\s*=/i.test(attrs) || !/\baria-valuemax\s*=/i.test(attrs)) {
        report('P0', '步进器语义', `role="spinbutton" 的 <${tag}> 缺 aria-valuemin / aria-valuemax / aria-valuenow`,
          '输入用 role="spinbutton" 并带 aria-valuemin / aria-valuemax / aria-valuenow，随值同步');
      }
    }

    // P1 表单控件标签
    if (['input', 'textarea', 'select'].includes(tag)) {
      const type = attrs.match(/\btype\s*=\s*["']([^"']+)["']/i)?.[1]?.toLowerCase();
      if (!['hidden', 'submit', 'reset', 'button', 'image'].includes(type)) {
        const id = attrs.match(/\bid\s*=\s*["']([^"']+)["']/i)?.[1];
        const hasLabel = ACCESSIBLE_NAME.test(attrs) || (id && labelsByFor.has(id))
          || wrappingLabels.some((l) => l.start < start && start < l.end && new RegExp(`<${tag}\\b`, 'i').test(l.inner));
        if (!hasLabel) {
          report('P1', '表单控件标签', `<${tag}> 缺可见 <label for> 或 aria-label（仅 placeholder 不算）`,
            '补 <label for="id"> 或 aria-label / aria-labelledby，不要只靠 placeholder');
        }
      }
    }

    // P1 自定义控件状态
    if (/\brole\s*=\s*["']tab["']/i.test(attrs) && !/\baria-selected\s*=/i.test(attrs)) {
      report('P1', '自定义控件状态', 'role="tab" 缺 aria-selected', '给页签同步 aria-selected="true|false"');
    }
    if (/\brole\s*=\s*["']switch["']/i.test(attrs) && tag !== 'input' && !/\baria-checked\s*=/i.test(attrs)) {
      report('P1', '自定义控件状态', '非原生 role="switch" 缺 aria-checked', '给开关同步 aria-checked="true|false"');
    }

    // P1 焦点顺序与语义树冲突
    const positiveTab = attrs.match(/\btabindex\s*=\s*["']([1-9]\d*)["']/i);
    if (positiveTab) {
      report('P1', '焦点顺序', `tabindex="${positiveTab[1]}" 使用正数破坏自然阅读顺序`,
        '用 tabindex="0" / "-1" 并调整 DOM 顺序与视觉一致');
    }
    if (/\baria-hidden\s*=\s*["']true["']/i.test(attrs) && ['button', 'input', 'select', 'textarea', 'a'].includes(tag)) {
      report('P1', '语义树冲突', `<${tag}> 标了 aria-hidden="true" 却仍可聚焦`,
        '隐藏视图用 hidden 属性退出语义树与焦点顺序，不要只加 aria-hidden');
    }
  }

  // JS 给非原生元素绑 onclick
  for (const jm of clean.matchAll(/(?:getElementById\(['"]([^'"]+)['"]\)|querySelector\(['"]#([^'"]+)['"]\))\s*\.onclick\s*=/gi)) {
    const id = jm[1] || jm[2];
    const tag = idToTag.get(id);
    if (tag && !NATIVE_INTERACTIVE.has(tag)) {
      add('P0', '语义化交互元素', `JS 给 #${id}（<${tag}>）绑 onclick，不是原生交互标签`,
        '改用 <button type="button"> 或带 href 的 <a>，再绑事件');
    }
  }

  if (hasStepper && !syncsValueNow) {
    add('P1', '步进器数值同步', '页面有 .sc-stepper / spinbutton，但未见 aria-valuenow 动态同步',
      '值变化时同步 setAttribute("aria-valuenow", String(value))，让读屏读到最新值');
  }

  return findings;
}

function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const files = args.filter((a) => !a.startsWith('--'));
  if (!files.length) {
    console.error('用法：node scripts/check-semantics.mjs <页面.html> [更多页面.html] [--json]');
    process.exit(2);
  }
  const findings = [];
  for (const file of files) {
    let text;
    try {
      text = readFileSync(file, 'utf8');
    } catch (err) {
      findings.push({ level: 'P0', file, rule: '读取文件', msg: String(err.message), fix: '检查文件路径' });
      continue;
    }
    for (const f of inspectSemantics(text)) findings.push({ ...f, file });
  }
  if (json) {
    console.log(JSON.stringify({ ok: !findings.some((f) => f.level === 'P0'), findings }, null, 2));
  } else {
    for (const f of findings) {
      console.log(`${f.level}  ${f.file}  [${f.rule}] ${f.msg}`);
      if (f.fix) console.log(`     修复：${f.fix}`);
    }
    const p0 = findings.filter((f) => f.level === 'P0').length;
    const p1 = findings.filter((f) => f.level === 'P1').length;
    console.log(`\n${files.length} 个文件，${findings.length} 条提示（${p0} 条 P0 / ${p1} 条 P1）· 启发式结果，需结合读屏与键盘复核`);
  }
  process.exit(findings.some((f) => f.level === 'P0') ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
