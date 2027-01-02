#!/usr/bin/env node
/**
 * check-hierarchy.mjs — 页面两级收纳与语义骨架检查（零依赖，启发式）。
 *
 * 规范见 DESIGN.md › 两级收纳与语义骨架（B1–B6）与 AI 生成界面禁止行为清单 33–35。
 * 与 check-backkey.mjs 共用 scripts/ds-layers.mjs 的唯一叠层清单。
 *
 * 用法：
 *   node scripts/check-hierarchy.mjs <页面.html...> [--json] [--mode=app|doc] [--strict]
 *   默认 app 模式；文件首部有 <!-- ds-hierarchy: doc --> 或 --mode=doc 时按文档 / 展台页轻量检查。
 *   任一条 P0 退出码 1；--strict 下 P1 也退出码 1。
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractLayerManifest, hasOverlayFeature } from './ds-layers.mjs';

const SKIP_RE = /<style\b[^>]*>[\s\S]*?<\/style>|<script\b[^>]*>[\s\S]*?<\/script>|<(pre|code)\b[^>]*>[\s\S]*?<\/\1>|<!--[\s\S]*?-->/gi;

function cleanMarkup(text) {
  // 保留 <!-- ds-hierarchy: doc --> 标记供模式判定后再剔除
  return text.replace(SKIP_RE, (m) => ' '.repeat(m.length));
}

/** 扫描标签栈，返回隐藏区间与叠层上下文区间（按起始位置偏移） */
function scanRegions(markup) {
  const stack = [];
  const hidden = [];
  const overlays = [];
  const tagRe = /<(\/)?([a-zA-Z][\w-]*)\b([^>]*)>/g;
  let m;
  while ((m = tagRe.exec(markup))) {
    const [, closing, rawTag, attrs] = m;
    const tag = rawTag.toLowerCase();
    if (closing) {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].tag === tag) {
          const top = stack[i];
          if (top.hidden) hidden.push([top.start, m.index + m[0].length]);
          if (top.overlay) overlays.push([top.start, m.index + m[0].length]);
          stack.length = i;
          break;
        }
      }
      continue;
    }
    if (['br', 'img', 'input', 'hr', 'meta', 'link', 'source', 'area', 'base', 'col', 'embed', 'param', 'track', 'wbr'].includes(tag)) continue;
    const isHidden = /\bhidden(?:\s|=|\/)/i.test(attrs) || /aria-hidden\s*=\s*["']true["']/i.test(attrs);
    const isOverlay = /\bdata-ds-layer\b/i.test(attrs) || /\brole\s*=\s*["']dialog["']/i.test(attrs) || /\baria-modal\s*=\s*["']true["']/i.test(attrs);
    stack.push({ tag, start: m.index, hidden: isHidden, overlay: isOverlay });
  }
  return { hidden, overlays };
}

const inRegions = (pos, regions) => regions.some(([a, b]) => pos >= a && pos < b);

function activeOnly(text, regions) {
  return text
    .split('')
    .map((ch, i) => (inRegions(i, regions) ? ' ' : ch))
    .join('');
}

/** 检查单个应用页面的层级结构 */
export function inspectApp(text) {
  const findings = [];
  const add = (level, rule, msg, fix) => findings.push({ level, rule, msg, fix });
  const manifest = extractLayerManifest(text);
  const catalog = /data-hierarchy-mode\s*=\s*["']catalog["']/.test(cleanMarkup(text));

  const markup = cleanMarkup(text);
  const { hidden, overlays } = scanRegions(markup);
  const excluded = [...hidden, ...overlays];
  const mainMarkup = activeOnly(markup, excluded);

  // B4 语义骨架：唯一 <h1>、一个 <main>、标题不跳级
  const headings = [...mainMarkup.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)]
    .map((m) => ({ level: Number(m[1]), text: m[2].replace(/<[^>]+>/g, '').trim().slice(0, 30) }));
  const h1s = headings.filter((h) => h.level === 1);
  if (h1s.length !== 1) {
    add('P0', '唯一 H1', `活跃主视图 <h1> 有 ${h1s.length} 个，应为 1 个`,
      '每页保留唯一活跃 <h1>；隐藏视图用 hidden / aria-hidden="true" 退出语义树，其余页签标题用按钮或 <h2>');
  }
  const mains = (mainMarkup.match(/<main\b/gi) || []).length;
  if (mains !== 1) {
    add('P0', '主地标', `活跃 <main> 有 ${mains} 个，应为 1 个`, '用一个 <main> 包裹页面主体内容');
  }
  for (let i = 1; i < headings.length; i++) {
    if (headings[i].level - headings[i - 1].level > 1) {
      add('P0', '标题跳级', `标题从 h${headings[i - 1].level} 跳到 h${headings[i].level}（${headings[i].text || '无文本'}）`,
        '按 h1 → h2 → h3 逐级递进，不跳级');
      break;
    }
  }

  // B3 一屏一个主按钮
  const primaryBtns = (mainMarkup.match(/\bclass\s*=\s*["'][^"']*\bsc-btn-primary\b/gi) || []).length;
  if (primaryBtns > 1) {
    add('P0', '主按钮数量', `活跃主视图有 ${primaryBtns} 个 .sc-btn-primary，应只留 1 个`,
      '其余动作用次按钮或行内操作；查看 / 编辑 / 确认收进 .sc-sheet 或二级页');
  }

  // B1 层级深度上限
  const pageLevels = [...text.matchAll(/data-page-level\s*=\s*["'](\d+)["']/g)].map((m) => Number(m[1]));
  if (Math.max(0, ...pageLevels) >= 3) {
    add('P0', '层级深度', '页面声明 data-page-level ≥ 3，超出两级收纳上限',
      '合并为两级：一级页面 + 二级分区 / 弹层 / 二级页，不允许三级以上子页链');
  }

  // B1 / B2 卡片数量与平铺（组件目录页可显式声明 catalog 豁免）
  if (!catalog) {
    const cardClasses = [...mainMarkup.matchAll(/\bclass\s*=\s*["']([^"']*)["']/gi)]
      .filter((m) => /\bsc-card\b/.test(m[1]));
    if (cardClasses.length > 5) {
      add('P1', '一级分区数量', `活跃一级 .sc-card 有 ${cardClasses.length} 张，超过 5 个上限`,
        '按主题合并到 2–5 个分区，或把二级详情收进 .sc-sheet / 二级页；组件陈列样板可在 <main> 声明 data-hierarchy-mode="catalog"');
    }
    const tag = /<(\w+)\b[^>]*class="[^"]*\bsc-card\b[^"]*"[^>]*>/g;
    let hit;
    const stack = [];
    while ((hit = tag.exec(mainMarkup))) {
      while (stack.length && stack[stack.length - 1].end < hit.index) stack.pop();
      if (stack.length) {
        add('P1', '卡片嵌套', '.sc-card 内嵌了另一张 .sc-card', '二级内容改用 surface-muted 区块或分隔线，不再套白卡');
        break;
      }
      stack.push({ end: hit.index + hit[0].length });
    }
  }

  // B4 <section> 必须有标题或 aria-label
  for (const m of mainMarkup.matchAll(/<section\b([^>]*)>([\s\S]*?)<\/section>/gi)) {
    const hasLabel = /\baria-label\s*=\s*["'][^"']+["']/i.test(m[1]) || /aria-labelledby/i.test(m[1]);
    const hasHeading = /<h[1-6]\b/i.test(m[2]);
    if (!hasLabel && !hasHeading) {
      add('P1', '分区语义', '<section> 既无标题也无 aria-label', '给分区补 <h2>/<h3> 或 aria-label；纯视觉分组不用 <section>');
      break;
    }
  }

  // A4 叠层清单交叉校验（与 check-backkey.mjs 共用唯一数据源）
  for (const id of manifest.missingInDeclared) {
    add('P0', '叠层漏登记', `HTML 标了 data-ds-layer="${id}"，但 window.DS_LAYERS 未登记`,
      '按 references/android.md › 返回键约定 A4 把该层按后进先出顺序加进 DS_LAYERS');
  }
  for (const id of manifest.missingInDom) {
    add('P0', '幽灵叠层', `window.DS_LAYERS 登记了 "${id}"，但 HTML 中没有对应 data-ds-layer`,
      '给该层最外层元素补 data-ds-layer="<id>"，或从清单移除');
  }
  if (hasOverlayFeature(text) && manifest.dom.length === 0 && manifest.declared.length === 0) {
    add('P0', '叠层无清单', '页面存在可打开层特征但没有任何叠层登记',
      '所有可打开层标 data-ds-layer 并集中登记到 window.DS_LAYERS');
  }
  if (/data-ds-layer-level\s*=\s*["']3["']|\blevel\s*:\s*3\b/.test(text)) {
    add('P0', '返回链深度', '叠层清单出现第三层子页（level 3）', '最多两级返回链：一级页面 + 二级浮层 / 子页');
  }
  if (manifest.declared.length && !/\bdsCanGoBack\b/.test(text)) {
    add('P1', '拦截态派生', '有 DS_LAYERS 但缺 window.dsCanGoBack()', '用 DS_LAYERS.some(isOpen) 派生 dsCanGoBack，供壳侧 isEnabled 同步');
  }
  return findings;
}

/** 文档 / 组件展台页的轻量检查 */
export function inspectDoc(text) {
  const findings = [];
  const markup = activeOnly(cleanMarkup(text), scanRegions(cleanMarkup(text)).hidden);
  if (!/<h1\b/i.test(markup)) {
    findings.push({
      level: 'P0', rule: '文档主标题',
      msg: '文档 / 展台页缺少 <h1>',
      fix: '保留一个页面级 <h1> 作为文档标题',
    });
  }
  return findings;
}

/** 按文件模式自动分派 */
export function inspectFile(text, mode) {
  const resolved = mode || (/<!--\s*ds-hierarchy:\s*doc\s*-->/.test(text) ? 'doc' : 'app');
  return resolved === 'doc' ? inspectDoc(text) : inspectApp(text);
}

function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const strict = args.includes('--strict');
  const modeIdx = args.indexOf('--mode');
  const mode = modeIdx >= 0 ? args[modeIdx + 1] : undefined;
  if (modeIdx >= 0 && !['app', 'doc'].includes(mode)) {
    console.error('--mode 只支持 app 或 doc');
    process.exit(2);
  }
  const files = args.filter((a, i) => !a.startsWith('--') && !(modeIdx >= 0 && i === modeIdx + 1));
  if (!files.length) {
    console.error('用法：node scripts/check-hierarchy.mjs <页面.html...> [--json] [--mode=app|doc] [--strict]');
    process.exit(2);
  }

  const findings = [];
  for (const file of files) {
    let text;
    try { text = readFileSync(file, 'utf8'); }
    catch { findings.push({ level: 'P0', file, rule: '读取文件', msg: '文件不存在或不可读' }); continue; }
    for (const f of inspectFile(text, mode)) findings.push({ ...f, file });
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
    console.log(`\n${findings.length} 条提示（${p0} 条 P0 / ${p1} 条 P1）· 启发式结果，需结合逐层返回回归`);
  }
  const failed = findings.some((f) => f.level === 'P0' || (strict && f.level === 'P1'));
  process.exit(failed ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
