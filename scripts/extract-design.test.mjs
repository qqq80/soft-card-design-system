import test from 'node:test';
import assert from 'node:assert/strict';
import { extractFromSources, renderMarkdown } from './extract-design.mjs';

const FIXTURE = [
  {
    path: 'styles.css',
    text: `
      :root { --brand: #336699; --bg: #f7f7f7; }
      .btn { background: #336699; color: #ffffff; border-radius: 10px; font-family: Inter, sans-serif; font-size: 15px;
             transition: opacity .2s ease; }
      .card { border-radius: 10px; font-size: 13px; }
      @media (max-width: 768px) { .btn { font-size: 14px; } }
      @media (prefers-reduced-motion: reduce) { .btn { transition: none; } }
    `,
  },
  {
    path: 'app.js',
    text: `const c = '#336699'; el.style.background = c; // 无动效`,
  },
];

test('从源码抽取颜色、变量、字体、圆角、时长与断点', () => {
  const r = extractFromSources(FIXTURE);
  assert.equal(r.files, 2);
  assert.equal(r.colors[0].value, '#336699');
  assert.ok(r.colors.some((c) => c.value === '#FFFFFF'));
  assert.ok(r.vars.some((v) => v.name === '--brand' && v.value === '#336699'));
  assert.ok(r.fonts.some((f) => f.value.includes('Inter')));
  assert.ok(r.radii.some((x) => x.value === '10px'));
  assert.ok(r.durations.some((d) => d.value === '200ms'));
  assert.ok(r.breakpoints.some((b) => b.value === '768px'));
  assert.equal(r.reducedMotionFiles, 1);
  assert.ok(r.hardcodedHex >= 4);
});

test('markdown 草稿含全部章节，未识别项不编造', () => {
  const r = extractFromSources([{ path: 'a.css', text: '.x { color: #123456; }' }]);
  const md = renderMarkdown(r, 'demo');
  assert.match(md, /^# DESIGN\.md 草稿/);
  assert.match(md, /## 颜色/);
  assert.match(md, /## 字体与字阶/);
  assert.match(md, /## 形状与动效/);
  assert.match(md, /未识别（unknown）/);
  // 没有任何字体信息时不得凭空出现具体字体名
  assert.match(md, /font-family \| 未识别（unknown）/);
});

test('长变量值（如 font-family 栈）不被半截截断，且表格转义竖线', () => {
  const stack = '-apple-system, BlinkMacSystemFont, "PingFang SC", "HarmonyOS Sans SC", "Noto Sans SC", "Microsoft YaHei", sans-serif';
  const r = extractFromSources([{ path: 'tokens.css', text: `:root { --font-sans: ${stack}; --shadow: 0 1px 2px rgba(0,0,0,.1) | 0 2px 8px rgba(0,0,0,.08); }` }]);
  assert.equal(r.vars.find((v) => v.name === '--font-sans').value, stack);
  const md = renderMarkdown(r, 'demo');
  assert.match(md, /\| `--font-sans` \| [^\n]*"Microsoft YaHei", sans-serif` \|/);
  const shadowRow = md.split('\n').find((l) => l.includes('`--shadow`'));
  assert.match(shadowRow, /\\\|/);
  assert.equal(shadowRow.split(/(?<!\\)\|/).length, 4, '竖线应被转义，表格仍为两列');
});

test('空输入不会抛错', () => {
  const r = extractFromSources([]);
  assert.equal(r.files, 0);
  assert.equal(r.varCount, 0);
  assert.match(renderMarkdown(r, 'empty'), /未识别（unknown）/);
});
