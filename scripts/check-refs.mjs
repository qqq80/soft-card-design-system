#!/usr/bin/env node
/**
 * check-refs.mjs — 引用与路径校验（零依赖）。
 *
 * 检查：
 *   1. SKILL.md 存在且带 name / description frontmatter；
 *   2. 所有文档里提到的 references/*.md、scripts/*.mjs、examples/*.html 真实存在；
 *   3. index.html#锚点 指向的 id 存在；
 *   4. `references/x.md › 标题` 的标题在该文件的一级/二级标题里；
 *   5. README / SKILL 列出的文件都存在；
 *   6. README / evals/README / SKILL / AGENTS 手写的用例数、version 与通过门槛与 evals/cases.json 一致。
 *
 * 用法：node scripts/check-refs.mjs [--json]
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n?/g, '\n');
const exists = (rel) => existsSync(path.join(ROOT, rel));

function mdFiles() {
  const list = ['README.md', 'SKILL.md', 'AGENTS.md'];
  for (const dir of ['references', 'evals']) {
    if (!existsSync(path.join(ROOT, dir))) continue;
    for (const f of readdirSync(path.join(ROOT, dir))) {
      if (f.endsWith('.md')) list.push(`${dir}/${f}`);
    }
  }
  return list.filter(exists);
}

function headings(md) {
  return md
    .split('\n')
    .filter((l) => /^#{1,3}\s+/.test(l))
    .map((l) => l.replace(/^#{1,3}\s+/, '').replace(/[`*]/g, '').trim());
}

/** 核对文档手写的用例数、version 与通过门槛是否和 evals/cases.json 一致 */
export function verifyEvalDocs(root = ROOT) {
  const hits = [];
  const readAt = (rel) => readFileSync(path.join(root, rel), 'utf8').replace(/\r\n?/g, '\n');
  const existsAt = (rel) => existsSync(path.join(root, rel));
  if (!existsAt('evals/cases.json')) return ['evals/cases.json 不存在'];

  let data;
  try {
    data = JSON.parse(readAt('evals/cases.json'));
  } catch {
    return ['evals/cases.json 无法解析为 JSON'];
  }
  const n = Array.isArray(data?.cases) ? data.cases.length : -1;
  const v = data?.version;
  if (n < 0) hits.push('evals/cases.json 缺少 cases 数组');
  if (v == null) hits.push('evals/cases.json 缺少 version');

  const docs = ['README.md', 'evals/README.md', 'SKILL.md', 'AGENTS.md'].filter(existsAt);
  const countRe = /(\d+)\s*条中文(?:评审|用例)/g;
  for (const f of docs) {
    const text = readAt(f);
    let m;
    while ((m = countRe.exec(text))) {
      if (Number(m[1]) !== n) hits.push(`${f} 写「${m[1]} 条中文…」，cases.json 实际 ${n} 条`);
    }
  }
  if (existsAt('evals/README.md')) {
    const t = readAt('evals/README.md');
    const vm = t.match(/`version:\s*(\d+)`/);
    if (!vm) hits.push('evals/README.md 未标注 `version: N`');
    else if (Number(vm[1]) !== v) hits.push(`evals/README.md 写 version: ${vm[1]}，cases.json 为 ${v}`);
    const tm = t.match(/(\d+)\s*条里至少\s*(\d+)\s*条/);
    if (!tm) hits.push('evals/README.md 未标注「N 条里至少 M 条」');
    else {
      if (Number(tm[1]) !== n) hits.push(`evals/README.md 门槛基数 ${tm[1]} 与实际 ${n} 条不一致`);
      const min = Math.ceil(n * 0.875);
      if (Number(tm[2]) !== min) hits.push(`evals/README.md 通过门槛 ${tm[2]}，按 87.5% 应为 ${min}`);
    }
  }
  return hits;
}

export function run() {
  const checks = [];
  const add = (name, hits) => checks.push({ name, ok: hits.length === 0, detail: hits });

  // 1. SKILL.md frontmatter
  const skillHits = [];
  if (!exists('SKILL.md')) skillHits.push('SKILL.md 不存在');
  else {
    const skill = read('SKILL.md');
    const fm = skill.match(/^---\n([\s\S]*?)\n---/);
    if (!fm) skillHits.push('缺少 frontmatter');
    else {
      if (!/^name:\s*\S+/m.test(fm[1])) skillHits.push('frontmatter 缺 name');
      if (!/^description:\s*\S+/m.test(fm[1])) skillHits.push('frontmatter 缺 description');
    }
  }
  add('SKILL.md 带 frontmatter（name / description）', skillHits);

  const files = mdFiles();
  const html = exists('index.html') ? read('index.html') : '';
  const ids = new Set([...html.matchAll(/\bid="([\w-]+)"/g)].map((m) => m[1]));

  // 2. 路径存在
  const pathHits = [];
  const pathRe = /(references\/[\w.-]+\.md|scripts\/[\w.-]+\.mjs|examples\/[\w.-]+\.html|evals\/[\w.-]+\.(?:json|md))/g;
  for (const f of [...files, 'index.html']) {
    if (!exists(f)) continue;
    const text = f === 'index.html' ? html : read(f);
    const seen = new Set();
    let m;
    while ((m = pathRe.exec(text))) {
      const p = m[1];
      if (seen.has(p)) continue;
      seen.add(p);
      if (!exists(p)) pathHits.push(`${f} 提到 ${p}，文件不存在`);
    }
  }
  add('文档提到的 references / scripts / examples / evals 路径均存在', pathHits);

  // 3. index.html#anchor
  const anchorHits = [];
  const seenA = new Set();
  for (const f of files) {
    const text = read(f);
    let m;
    const re = /index\.html#([\w-]+)/g;
    while ((m = re.exec(text))) {
      const key = `${f}#${m[1]}`;
      if (seenA.has(key)) continue;
      seenA.add(key);
      if (!ids.has(m[1])) anchorHits.push(`${f} 引用 index.html#${m[1]}，但 index.html 没有该 id`);
    }
  }
  add('index.html#锚点全部存在', anchorHits);

  // 4. file.md › 标题
  const citeHits = [];
  const seenC = new Set();
  const citeRe = /references\/([\w.-]+\.md)\s*›\s*([^\s`，。；：、）)（(“”"'<>]+)/g;
  for (const f of files) {
    const text = read(f);
    let m;
    while ((m = citeRe.exec(text))) {
      const target = `references/${m[1]}`;
      const title = m[2].replace(/[.,;:]+$/, '');
      const key = `${target}#${title}`;
      if (seenC.has(key)) continue;
      seenC.add(key);
      if (!exists(target)) {
        citeHits.push(`${f} 引用 ${target} › ${title}，文件不存在`);
        continue;
      }
      const hs = headings(read(target));
      if (!hs.some((h) => h.includes(title) || title.includes(h))) {
        citeHits.push(`${f} 引用 ${target} › ${title}，但该文件没有匹配的标题`);
      }
    }
  }
  add('`references/x.md › 标题` 引用全部命中真实标题', citeHits);

  // 5. README 列的仓库内容
  const repoHits = [];
  if (exists('README.md')) {
    const readme = read('README.md');
    for (const p of ['index.html', 'tokens.css', 'soft-card.css', 'SKILL.md', 'examples/example.html', 'scripts/contrast.mjs', 'scripts/check-tokens.mjs', 'scripts/check-refs.mjs']) {
      if (!readme.includes(p)) repoHits.push(`README 未提到 ${p}`);
    }
  }
  add('README 覆盖核心文件', repoHits);

  // 6. 文档用例数与 evals/cases.json 一致
  add('文档用例数、version 与通过门槛和 evals/cases.json 一致', verifyEvalDocs(ROOT));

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
