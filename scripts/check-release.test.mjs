import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { run, extractReleaseSection } from './check-release.mjs';

function fixture({ version = '4.5.0', changelog = '## v4.5（2027-01）· 测试\n\n- 改动一\n\n## v4.4（2027-01）\n\n- 旧改动\n', release = true } = {}) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'scds-release-'));
  mkdirSync(path.join(dir, '.github/workflows'), { recursive: true });
  writeFileSync(path.join(dir, 'constraints.json'), JSON.stringify({ version }));
  writeFileSync(path.join(dir, 'CHANGELOG.md'), changelog);
  if (release) {
    writeFileSync(path.join(dir, '.github/workflows/release.yml'), 'on:\n  push:\n    tags: ["v*"]\nCHANGELOG.md\n');
  }
  return dir;
}

test('仓库当前发版预检全部通过', () => {
  const checks = run();
  assert.equal(checks.length, 4);
  assert.deepEqual(checks.filter((c) => !c.ok), []);
});

test('extractReleaseSection 与 release.yml 同正则，提取当前段不含历史段', () => {
  const log = '# 更新日志\n\n## v4.5（2027-01）· 新功能\n\n- A\n- B\n\n## v4.4（2027-01）· 旧\n\n- C\n';
  const sec = extractReleaseSection(log, 'v4.5');
  assert.equal(sec.subtitle, '新功能');
  assert.match(sec.body, /- A/);
  assert.doesNotMatch(sec.body, /- C/);
  assert.equal(extractReleaseSection(log, 'v4.6'), null);
  assert.equal(extractReleaseSection('## v4.5.10\n\n- x\n', 'v4.5.1'), null, 'tag 中的点须转义');
});

test('发版预检能发现漏写 CHANGELOG、版本漂移与 release.yml 失配', () => {
  const dir = fixture({ changelog: '## v4.4（2027-01）\n\n- 旧改动\n' });
  try {
    const hits = run(dir).filter((c) => !c.ok).flatMap((c) => c.detail);
    assert.ok(hits.some((h) => h.includes('缺少 v4.5 段落')));
    assert.ok(hits.some((h) => h.includes('最新版本段为 v4.4')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  const dir2 = fixture({ release: false });
  try {
    const hits = run(dir2).filter((c) => !c.ok).flatMap((c) => c.detail);
    assert.ok(hits.some((h) => h.includes('release.yml 不存在')));
  } finally {
    rmSync(dir2, { recursive: true, force: true });
  }
});
