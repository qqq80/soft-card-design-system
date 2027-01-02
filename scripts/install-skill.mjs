#!/usr/bin/env node
/**
 * install-skill.mjs — 把本仓库同步安装为本机 CodeBuddy Skill（零依赖）。
 *
 * 用法：
 *   node scripts/install-skill.mjs                 # 同步到 ~/.codebuddy/skills/soft-card-design
 *   node scripts/install-skill.mjs --target <dir>  # 指定安装目录
 *   node scripts/install-skill.mjs --check         # 只检查是否漂移，不写文件
 *
 * 排除 .git / node_modules / .github；同步后校验 SKILL.md description 的最新版本
 * 与 constraints.json › version 对齐，避免本机副本悄悄落后于仓库。
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_TARGET = path.join(os.homedir(), '.codebuddy', 'skills', 'soft-card-design');
const EXCLUDE = new Set(['.git', 'node_modules', '.github']);

export function collectFiles(root) {
  const out = [];
  const walk = (dir, prefix = '') => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (EXCLUDE.has(e.name)) continue;
      const rel = prefix ? `${prefix}/${e.name}` : e.name;
      if (e.isDirectory()) walk(path.join(dir, e.name), rel);
      else if (e.isFile()) out.push(rel);
    }
  };
  walk(root);
  return out.sort();
}

/** 校验 SKILL.md frontmatter description 的最新版本与 constraints.json 一致 */
export function verifySkillVersion(root = ROOT) {
  const hits = [];
  if (!existsSync(path.join(root, 'constraints.json'))) return ['constraints.json 不存在'];
  let raw;
  try {
    raw = JSON.parse(readFileSync(path.join(root, 'constraints.json'), 'utf8')).version;
  } catch {
    return ['constraints.json 无法解析为 JSON'];
  }
  const m = String(raw ?? '').match(/^(\d+)\.(\d+)/);
  if (!m) return [`constraints.json › version 无法解析：${raw}`];
  const tag = `v${m[1]}.${m[2]}`;
  if (!existsSync(path.join(root, 'SKILL.md'))) return ['SKILL.md 不存在'];
  const skill = readFileSync(path.join(root, 'SKILL.md'), 'utf8').replace(/\r\n?/g, '\n');
  const fm = skill.match(/^---\n([\s\S]*?)\n---/);
  const desc = fm?.[1].match(/^description:\s*(.*)$/m)?.[1] ?? '';
  const vs = [...desc.matchAll(/v\d+\.\d+/g)].map((x) => x[0]);
  if (!vs.includes(tag)) hits.push(`SKILL.md description 未提及当前版本 ${tag}`);
  else if (vs[vs.length - 1] !== tag) hits.push(`SKILL.md description 最新版本为 ${vs[vs.length - 1]}，应为 ${tag}`);
  return hits;
}

/** 检查目标目录与仓库的差异（缺失或内容不同） */
export function checkSync(root = ROOT, target = DEFAULT_TARGET) {
  const drift = [];
  for (const rel of collectFiles(root)) {
    const dst = path.join(target, rel);
    if (!existsSync(dst)) { drift.push(`${rel}（缺失）`); continue; }
    const a = readFileSync(path.join(root, rel));
    const b = readFileSync(dst);
    if (!a.equals(b)) drift.push(`${rel}（内容不同）`);
  }
  return drift;
}

/** 同步安装，返回复制的文件数 */
export function installSkill(root = ROOT, target = DEFAULT_TARGET) {
  let copied = 0;
  for (const rel of collectFiles(root)) {
    const dst = path.join(target, rel);
    mkdirSync(path.dirname(dst), { recursive: true });
    const data = readFileSync(path.join(root, rel));
    if (existsSync(dst) && readFileSync(dst).equals(data)) continue;
    writeFileSync(dst, data);
    copied += 1;
  }
  return { copied, total: collectFiles(root).length };
}

function main() {
  const argv = process.argv.slice(2);
  const ti = argv.indexOf('--target');
  const target = ti >= 0 && argv[ti + 1] ? path.resolve(argv[ti + 1]) : DEFAULT_TARGET;
  const checkOnly = argv.includes('--check');

  const verHits = verifySkillVersion(ROOT);
  if (verHits.length) {
    console.error('SKILL 版本校验未通过：');
    for (const h of verHits) console.error('  · ' + h);
    process.exit(1);
  }
  if (checkOnly) {
    const drift = checkSync(ROOT, target);
    if (drift.length) {
      console.error(`${target} 与仓库有 ${drift.length} 处漂移，请运行 node scripts/install-skill.mjs：`);
      for (const d of drift.slice(0, 20)) console.error('  · ' + d);
      process.exit(1);
    }
    console.log(`${target} 与仓库一致（${collectFiles(ROOT).length} 个文件），SKILL 描述版本对齐`);
    return;
  }
  const { copied, total } = installSkill(ROOT, target);
  console.log(`已同步 ${copied} 个文件（共 ${total} 个）到 ${target}，SKILL 描述版本对齐`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
