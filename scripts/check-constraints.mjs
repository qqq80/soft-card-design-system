#!/usr/bin/env node
/**
 * check-constraints.mjs — 质量门槛一致性门禁（零依赖）。
 *
 * 验证 constraints.json 声明的数值与仓库实物一致，防止「文档写了、代码没做到」或「阈值各改各的」：
 *   1. constraints.json 结构完整、数值合法；
 *   2. 令牌对齐：tokens.css 的时长 / 圆角 / 字号 / 触控尺寸与 constraints.json 一致；
 *   3. 脚本对齐：contrast.mjs 的配对下限只取 text / graphic 两档；
 *   4. 文档对齐：DESIGN.md 的版本号与 constraints.version 一致，减弱动态守卫存在；
 *   5. 图标配方：DESIGN.md 写明 maskable 图形占比 60–70%。
 *
 * 用法：node scripts/check-constraints.mjs [--json]   任一项失败退出码 1。
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONSTRAINTS, ROOT } from './constraints.mjs';
import { PAIRS } from './contrast.mjs';

const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

function parseDurMs(tokensCss) {
  const out = [];
  for (const m of tokensCss.matchAll(/--ui-dur-[\w-]+\s*:\s*([\d.]+)(s|ms)\s*;/g)) {
    out.push(parseFloat(m[1]) * (m[2] === 's' ? 1000 : 1));
  }
  return out.map((n) => Math.round(n));
}

export function run() {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok, detail });
  const C = CONSTRAINTS;

  // 1. 结构
  const schemaOk =
    C && C.contrast && Number.isFinite(C.contrast.text) && Number.isFinite(C.contrast.graphic) &&
    C.typography && Number.isFinite(C.typography.minFontPx) && Number.isFinite(C.typography.tabbarLabelPx) &&
    C.touch && Number.isFinite(C.touch.targetPx) && Number.isFinite(C.touch.gapPx) &&
    C.spacing && Number.isFinite(C.spacing.gridPx) &&
    Array.isArray(C.radiusPx) && C.radiusPx.length === 4 &&
    C.motion && Array.isArray(C.motion.durationsMs) && C.motion.durationsMs.length === 5 && Number.isFinite(C.motion.reducedMotionMs) &&
    C.icon && Number.isFinite(C.icon.glyphMinPct) && Number.isFinite(C.icon.glyphMaxPct) &&
    C.expressive && Number.isFinite(C.expressive.overshootMaxPct);
  add('constraints.json 结构完整（对比度 / 字体 / 触控 / 间距 / 圆角 / 动效 / 图标 / 表现层）', schemaOk, schemaOk ? '' : JSON.stringify(C));
  if (!schemaOk) return checks;

  const tokens = read('tokens.css');

  // 2. 令牌对齐
  const durs = parseDurMs(tokens);
  const dursSorted = [...durs].sort((a, b) => a - b);
  const wantDurs = [...C.motion.durationsMs].sort((a, b) => a - b);
  add('tokens.css 五档时长与 constraints.motion.durationsMs 一致', JSON.stringify(dursSorted) === JSON.stringify(wantDurs), `tokens=${dursSorted.join(',')} constraints=${wantDurs.join(',')}`);

  const getVar = (name) => {
    const m = tokens.match(new RegExp(`--ui-${name}\\s*:\\s*([^;]+);`));
    return m ? m[1].trim() : null;
  };
  const px = (v) => (v ? parseFloat(v) : NaN);
  add('minFontPx 与 --ui-fs-caption 一致', px(getVar('fs-caption')) === C.typography.minFontPx, `${getVar('fs-caption')} vs ${C.typography.minFontPx}`);
  add('tabbarLabelPx 与 --ui-fs-micro 一致', px(getVar('fs-micro')) === C.typography.tabbarLabelPx, `${getVar('fs-micro')} vs ${C.typography.tabbarLabelPx}`);
  add('targetPx 与 --ui-tap-min 一致', px(getVar('tap-min')) === C.touch.targetPx, `${getVar('tap-min')} vs ${C.touch.targetPx}`);
  add('gridPx 与 --ui-space-4 一致', px(getVar('space-4')) === C.spacing.gridPx, `${getVar('space-4')} vs ${C.spacing.gridPx}`);
  const radii = ['sm', 'md', 'lg', 'full'].map((k) => px(getVar(`radius-${k}`)));
  add('radiusPx 四档与 --ui-radius-* 一致', JSON.stringify(radii) === JSON.stringify(C.radiusPx), `tokens=${radii.join(',')} constraints=${C.radiusPx.join(',')}`);

  // 3. 配伍下限只取两档
  const allowed = new Set([C.contrast.text, C.contrast.graphic]);
  const mins = [...new Set(PAIRS.map((p) => p[2]))];
  add('contrast.mjs 配对下限只使用 text / graphic 两档', mins.every((m) => allowed.has(m)), `PAIRS mins = ${mins.join(',')}`);

  // 4. 文档与守卫
  const design = read('DESIGN.md');
  add('DESIGN.md 版本号与 constraints.version 一致', design.includes('**版本**：`' + C.version + '`'), `constraints.version=${C.version}`);
  const css = read('soft-card.css');
  const rm = css.match(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*?\n\}/);
  const guardOk = !!rm && /animation\s*:\s*none\s*!important/.test(rm[0]) && /transition\s*:\s*none\s*!important/.test(rm[0]);
  add('soft-card.css 含减弱动态守卫且确实关闭动画 / 过渡', guardOk);

  // 5. 图标配方
  const pct = `${C.icon.glyphMinPct}–${C.icon.glyphMaxPct}%`;
  add(`DESIGN.md 写明 maskable 图形占比 ${pct}`, design.includes(pct), pct);

  return checks;
}

function main() {
  const checks = run();
  const failed = checks.filter((c) => !c.ok);
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({ ok: failed.length === 0, total: checks.length, checks }, null, 2));
  } else {
    for (const c of checks) console.log(`${c.ok ? '  ok  ' : ' FAIL '} ${c.name}${c.ok || !c.detail ? '' : ` — ${c.detail}`}`);
    console.log(`\n${checks.length} 项，${failed.length} 项未通过 · constraints.json`);
  }
  process.exit(failed.length ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
