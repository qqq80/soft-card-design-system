import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { run, verifyEvalDocs } from './check-refs.mjs';

test('仓库当前引用检查全部通过', () => {
  const checks = run();
  assert.ok(checks.length >= 6);
  assert.deepEqual(checks.filter((c) => !c.ok), []);
});

test('SKILL.md 的 frontmatter 包含 name 与 description', () => {
  const skill = readFileSync(new URL('../SKILL.md', import.meta.url), 'utf8');
  assert.match(skill, /^---\n[\s\S]*?name:\s*soft-card-design/);
  assert.match(skill, /description:\s*\S+/);
});

test('verifyEvalDocs 对一致的文档返回 0 条问题', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'scds-evals-ok-'));
  try {
    mkdirSync(path.join(dir, 'evals'));
    writeFileSync(path.join(dir, 'evals/cases.json'), JSON.stringify({ version: 9, cases: new Array(24).fill({}) }));
    writeFileSync(path.join(dir, 'README.md'), '| `evals/cases.json` | 24 条中文评审用例 |');
    writeFileSync(path.join(dir, 'evals/README.md'), '`cases.json` 有 24 条中文用例（`version: 9`）。\n- 24 条里至少 21 条不带 avoid。');
    writeFileSync(path.join(dir, 'SKILL.md'), '24 条中文评审用例');
    writeFileSync(path.join(dir, 'AGENTS.md'), '24 条中文评审用例');
    assert.deepEqual(verifyEvalDocs(dir), []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('verifyEvalDocs 能发现用例数、version 与门槛漂移', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'scds-evals-bad-'));
  try {
    mkdirSync(path.join(dir, 'evals'));
    writeFileSync(path.join(dir, 'evals/cases.json'), JSON.stringify({ version: 9, cases: new Array(24).fill({}) }));
    writeFileSync(path.join(dir, 'README.md'), '20 条中文评审用例');
    writeFileSync(path.join(dir, 'evals/README.md'), '`cases.json` 有 24 条中文用例（`version: 8`）。\n- 24 条里至少 19 条不带 avoid。');
    writeFileSync(path.join(dir, 'SKILL.md'), '24 条中文评审用例');
    writeFileSync(path.join(dir, 'AGENTS.md'), '24 条中文评审用例');
    const hits = verifyEvalDocs(dir);
    assert.ok(hits.some((h) => h.includes('README.md 写「20 条中文')));
    assert.ok(hits.some((h) => h.includes('version: 8')));
    assert.ok(hits.some((h) => h.includes('通过门槛 19')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
