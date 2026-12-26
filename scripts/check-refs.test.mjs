import test from 'node:test';
import assert from 'node:assert/strict';
import { run } from './check-refs.mjs';

test('仓库当前引用检查全部通过', () => {
  const checks = run();
  assert.ok(checks.length >= 5);
  assert.deepEqual(checks.filter((c) => !c.ok), []);
});

test('SKILL.md 的 frontmatter 包含 name 与 description', async () => {
  const { readFileSync } = await import('node:fs');
  const skill = readFileSync(new URL('../SKILL.md', import.meta.url), 'utf8');
  assert.match(skill, /^---\n[\s\S]*?name:\s*soft-card-design/);
  assert.match(skill, /description:\s*\S+/);
});
