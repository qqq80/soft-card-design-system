import test from 'node:test';
import assert from 'node:assert/strict';
import { run } from './check-constraints.mjs';

test('constraints.json 与令牌、脚本、文档全部对齐', () => {
  const checks = run();
  assert.deepEqual(checks.filter((c) => !c.ok), []);
  assert.ok(checks.length >= 10);
});

test('每项检查都有明确名称', () => {
  for (const c of run()) assert.ok(typeof c.name === 'string' && c.name.length > 4);
});
