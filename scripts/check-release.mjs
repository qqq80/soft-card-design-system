#!/usr/bin/env node
/**
 * check-release.mjs — 发版预检（零依赖）。
 *
 * 与 .github/workflows/release.yml 使用同一套正则提取 CHANGELOG 版本段落，
 * 在打 tag 之前就拦住「漏写 CHANGELOG / 版本号漂移 / release.yml 失配」，
 * 而不是等 tag 推送后 Release Notes 工作流 exit 1 才发现。
 *
 * 检查：
 *   1. constraints.json › version 合法，推出当前 tag（vX.Y）；
 *   2. .github/workflows/release.yml 存在且监听 v* tag；
 *   3. CHANGELOG.md 存在且能被 release.yml 的正则命中当前 tag 段落，正文非空；
 *   4. CHANGELOG.md 最新版本段落 == 当前 tag（发版前必须补新段，防止版本漂移）。
 *
 * 用法：node scripts/check-release.mjs [--json]   任一项失败退出码 1。
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel, root = ROOT) => readFileSync(path.join(root, rel), 'utf8').replace(/\r\n?/g, '\n');
const exists = (rel, root = ROOT) => existsSync(path.join(root, rel));

/** 与 release.yml 完全一致的段落提取逻辑 */
export function extractReleaseSection(changelog, tag) {
  const esc = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const header = changelog.match(new RegExp(`^## ${esc}(?=[\\s·（(]|$)([^\\n]*)`, 'm'));
  if (!header) return null;
  const m = changelog.match(new RegExp(`^## ${esc}(?=[\\s·（(]|$)[^\\n]*\\n([\\s\\S]*?)(?=^## v|\\Z)`, 'm'));
  return { title: header[0], subtitle: header[1].split('·').slice(1).join('·').trim(), body: m ? m[1].trim() : '' };
}

export function run(root = ROOT) {
  const checks = [];
  const add = (name, hits) => checks.push({ name, ok: hits.length === 0, detail: hits });

  // 1. 版本来源
  let tag = null;
  const versionHits = [];
  if (!exists('constraints.json', root)) versionHits.push('constraints.json 不存在');
  else {
    let raw;
    try {
      raw = JSON.parse(read('constraints.json', root)).version;
    } catch {
      raw = null;
      versionHits.push('constraints.json 无法解析为 JSON');
    }
    const m = String(raw ?? '').match(/^(\d+)\.(\d+)\.(\d+)/);
    if (!m) versionHits.push(`constraints.json › version 不是 X.Y.Z：${raw}`);
    else tag = `v${m[1]}.${m[2]}`;
  }
  add('constraints.json › version 合法并推出当前 tag', versionHits);

  // 2. release.yml 监听 v* tag
  const wfHits = [];
  const wf = '.github/workflows/release.yml';
  if (!exists(wf, root)) wfHits.push(`${wf} 不存在`);
  else {
    const t = read(wf, root);
    if (!/tags:\s*\[[^\]]*"v\*"/.test(t)) wfHits.push(`${wf} 未监听 tags: ["v*"]`);
    if (!/CHANGELOG\.md/.test(t)) wfHits.push(`${wf} 未引用 CHANGELOG.md`);
  }
  add('release.yml 监听 v* tag 并从 CHANGELOG 取正文', wfHits);

  // 3. 当前 tag 段落可被提取且非空
  const secHits = [];
  let section = null;
  if (!exists('CHANGELOG.md', root)) secHits.push('CHANGELOG.md 不存在');
  else if (tag) {
    const log = read('CHANGELOG.md', root);
    section = extractReleaseSection(log, tag);
    if (!section) secHits.push(`CHANGELOG.md 缺少 ${tag} 段落，打 tag 后 Release Notes 会失败`);
    else if (!section.body) secHits.push(`CHANGELOG.md 的 ${tag} 段落正文为空`);
  }
  add('CHANGELOG.md 含当前 tag 的非空段落', secHits);

  // 4. 最新版本段落与当前 tag 一致
  const driftHits = [];
  if (tag && exists('CHANGELOG.md', root)) {
    const log = read('CHANGELOG.md', root);
    const first = log.match(/^## (v\d+\.\d+(?:\.\d+)?)/m);
    if (!first) driftHits.push('CHANGELOG.md 没有 `## vX.Y` 段落');
    else if (first[1] !== tag) {
      driftHits.push(`CHANGELOG.md 最新版本段为 ${first[1]}，与 constraints.json 推出的 ${tag} 不一致（发版前先补段落并升版本）`);
    }
  }
  add('CHANGELOG.md 最新版本段与 constraints.json 版本一致', driftHits);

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
