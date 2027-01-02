#!/usr/bin/env node
/**
 * ds-layers.mjs — 叠层清单唯一数据源解析器（零依赖，被 check-backkey / check-hierarchy 共用）。
 *
 * 契约见 references/android.md › 返回键约定 A4：
 *   - 每个可打开层在最外层元素标 data-ds-layer="<id>"；
 *   - 页面声明 window.DS_LAYERS = [{ id: '<id>', isOpen, close }, ...]（后进先出，最上层在前）；
 *   - window.dsBack() 与 window.dsCanGoBack() 均从同一张清单派生。
 *
 * 导出 extractLayerManifest(text)：返回 dom / declared / missingInDeclared / missingInDom。
 */
import { readFileSync } from 'node:fs';

const SCRIPT_RE = /<script\b[^>]*>[\s\S]*?<\/script>/gi;
const STYLE_RE = /<style\b[^>]*>[\s\S]*?<\/style>/gi;
const CODE_RE = /<(pre|code)\b[^>]*>[\s\S]*?<\/\1>/gi;

/** 只保留真实 DOM 标记与 JS，去掉样式 / 代码示例 */
function codeAndMarkup(text) {
  return text.replace(STYLE_RE, '').replace(CODE_RE, '');
}

/** 只保留真实 DOM 标记 */
function markupOnly(text) {
  return codeAndMarkup(text).replace(SCRIPT_RE, '');
}

/** HTML 中显式登记的叠层 id（按出现顺序） */
export function extractDomLayers(text) {
  const ids = [];
  for (const m of markupOnly(text).matchAll(/\bdata-ds-layer\s*=\s*(?:"([^"]+)"|'([^']+)')/g)) {
    const id = (m[1] || m[2] || '').trim();
    if (id && !ids.includes(id)) ids.push(id);
  }
  return ids;
}

/** 按顶层逗号切分数组体，忽略括号 / 花括号 / 字符串内部的逗号 */
function topLevelItems(body) {
  const items = [];
  let start = 0;
  let depth = 0;
  let quote = '';
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (quote) {
      if (ch === '\\') { i++; continue; }
      if (ch === quote) quote = '';
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') { quote = ch; continue; }
    if ('([{'.includes(ch)) depth++;
    else if (')]}'.includes(ch)) depth--;
    else if (ch === ',' && depth === 0) {
      items.push(body.slice(start, i));
      start = i + 1;
    }
  }
  items.push(body.slice(start));
  return items.map((s) => s.trim()).filter(Boolean);
}

/** window.DS_LAYERS 中登记的叠层 id（按清单顺序，最上层在前） */
export function extractDeclaredLayers(text) {
  const m = codeAndMarkup(text).match(/\b(?:window\.)?DS_LAYERS\s*=\s*\[([\s\S]*?)\]\s*;/);
  if (!m) return [];
  const ids = [];
  for (const item of topLevelItems(m[1])) {
    const id = item.match(/^\{\s*\bid\s*:\s*(?:'([^']+)'|"([^"]+)")\s*[,}]/)
      || item.match(/^(?:'([^']+)'|"([^"]+)")$/);
    const name = (id?.[1] || id?.[2] || '').trim();
    if (name && !ids.includes(name)) ids.push(name);
  }
  return ids;
}

/** 页面是否存在可打开层的静态特征（用于提示漏登记） */
export function hasOverlayFeature(text) {
  return /\bsc-sheet\b|\bsc-lightbox\b|<dialog\b|\brole="dialog"|\baria-modal="true"/i.test(markupOnly(text));
}

/** 返回 DOM 与 JS 清单的交叉校验结果 */
export function extractLayerManifest(text) {
  const dom = extractDomLayers(text);
  const declared = extractDeclaredLayers(text);
  return {
    dom,
    declared,
    missingInDeclared: dom.filter((id) => !declared.includes(id)),
    missingInDom: declared.filter((id) => !dom.includes(id)),
  };
}

export function readLayerManifest(file) {
  return extractLayerManifest(readFileSync(file, 'utf8'));
}
