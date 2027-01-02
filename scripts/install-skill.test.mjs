import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { collectFiles, verifySkillVersion, checkSync, installSkill } from './install-skill.mjs';

function fixture() {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'scds-skill-src-'));
  writeFileSync(path.join(dir, 'constraints.json'), JSON.stringify({ version: '4.5.0' }));
  writeFileSync(path.join(dir, 'SKILL.md'), '---\nname: soft-card-design\ndescription: v4.4 ... v4.5 打磨步进器\n---\n# Skill\n');
  writeFileSync(path.join(dir, 'tokens.css'), ':root{--ui-bg:#F4F6F5}');
  mkdirSync(path.join(dir, 'references'));
  writeFileSync(path.join(dir, 'references/tokens.md'), '# 令牌\n');
  for (const skip of ['.git', 'node_modules', '.github']) {
    mkdirSync(path.join(dir, skip));
    writeFileSync(path.join(dir, skip, 'skip.txt'), 'skip');
  }
  return dir;
}

test('当前仓库 SKILL 描述版本与 constraints.json 对齐', () => {
  assert.deepEqual(verifySkillVersion(), []);
});

test('install-skill 同步、排除目录 --git/node_modules/.github 并检测漂移', () => {
  const src = fixture();
  const dst = mkdtempSync(path.join(os.tmpdir(), 'scds-skill-dst-'));
  try {
    assert.deepEqual(collectFiles(src), ['SKILL.md', 'constraints.json', 'references/tokens.md', 'tokens.css']);
    assert.deepEqual(verifySkillVersion(src), []);
    const r = installSkill(src, dst);
    assert.equal(r.copied, 4);
    assert.equal(r.total, 4);
    assert.deepEqual(checkSync(src, dst), []);
    assert.equal(installSkill(src, dst).copied, 0, '重复安装应幂等');

    writeFileSync(path.join(dst, 'tokens.css'), ':root{--ui-bg:#000000}');
    assert.ok(checkSync(src, dst).some((d) => d.includes('tokens.css（内容不同）')));
    installSkill(src, dst);
    assert.deepEqual(checkSync(src, dst), []);

    writeFileSync(path.join(src, 'SKILL.md'), '---\nname: soft-card-design\ndescription: v4.4 新增步进器\n---\n');
    assert.ok(verifySkillVersion(src).some((h) => h.includes('未提及当前版本 v4.5')));
  } finally {
    rmSync(src, { recursive: true, force: true });
    rmSync(dst, { recursive: true, force: true });
  }
});
