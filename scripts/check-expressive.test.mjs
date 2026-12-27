import test from 'node:test';
import assert from 'node:assert/strict';
import {
  run,
  parseExpressiveTokens,
  scanExpressiveCss,
  EXPECTED_DURATIONS,
  EXPECTED_STAGGER,
  EXPECTED_CURVES,
  EXPECTED_SPRINGS,
} from './check-expressive.mjs';

test('仓库表现层全部 8 项检查通过', () => {
  const checks = run();
  assert.equal(checks.length, 8);
  assert.deepEqual(checks.filter((c) => !c.ok), []);
});

test('表现层令牌解析取出 --ex-* 且与预期常量一致', () => {
  const tokens = parseExpressiveTokens(
    ':root{--ex-dur-tap:.12s;--ex-stagger:70ms;--ex-ease-glide:cubic-bezier(.16,1,.3,1);--ui-primary:#fff}'
  );
  assert.equal(tokens['--ex-dur-tap'], '.12s');
  assert.equal(tokens['--ex-stagger'], '70ms');
  assert.equal(tokens['--ex-ease-glide'], 'cubic-bezier(.16,1,.3,1)');
  assert.ok(!('--ui-primary' in tokens));
  assert.equal(EXPECTED_DURATIONS.cinematic, 1200);
  assert.equal(EXPECTED_STAGGER, 70);
  assert.deepEqual(EXPECTED_CURVES.pop, [0.34, 1.56, 0.64, 1]);
  assert.equal(EXPECTED_SPRINGS.stackDampingRatio, 0.85);
});

test('表现层写死颜色 / 圆角 / 字号 / 动效字面量 / z-index 会被拦截', () => {
  const hits = scanExpressiveCss(
    '.a{color:#fff;background:rgba(0,0,0,.4);border-radius:20px;font-size:14px}' +
      '.b{transition:transform .3s var(--ex-ease-glide)}.c{animation:rise 1.2s var(--ex-ease-glide)}' +
      '.d{animation:pop var(--ex-dur-scene) ease}.e{z-index:5}'
  );
  const rules = hits.map((h) => h.split(' ')[0]);
  assert.ok(rules.includes('color'));
  assert.ok(rules.includes('literal'));
  assert.ok(rules.includes('motion'));
  assert.ok(rules.includes('easing'));
  assert.ok(rules.includes('z-index'));
});

test('表现层使用 --ex-* 令牌与白名单值时不被拦截', () => {
  const hits = scanExpressiveCss(
    '.a{color:var(--ex-stage-ink);background:var(--ex-stage-bg);border-radius:var(--ui-radius-md);' +
      'font-size:var(--ex-fs-lead);padding:0 var(--ex-gutter);z-index:var(--ex-z-aurora);' +
      'transition:transform var(--ex-dur-step) var(--ex-ease-glide);animation:sxRise var(--ex-dur-hero) var(--ex-ease-glide) both}' +
      '.b{border-radius:50%;width:calc(100% - var(--ex-gutter));opacity:0}'
  );
  assert.deepEqual(hits, []);
});

test('表现层 HTML 内联样式同样被检查，script 内文本忽略', () => {
  const html =
    '<style>.a{font-size:8px}</style><div style="color:#000"></div>' +
    '<script>var x="color: #fff; border-radius: 9px"</script>';
  const hits = scanExpressiveCss(html, { html: true });
  assert.equal(hits.length, 2);
});
