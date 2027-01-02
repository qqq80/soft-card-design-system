import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  run,
  checkVendorAttribution,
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

test('逐组件 MIT 文件头与 Uiverse 署名校验（通用，不绑定具体组件清单）', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'scds-vendor-'));
  const put = (rel, text) => {
    const p = path.join(dir, rel);
    mkdirSync(path.dirname(p), { recursive: true });
    writeFileSync(p, text);
  };
  try {
    assert.deepEqual(checkVendorAttribution(dir), [], '无上游目录时不应误报');
    put('expressive/vendor/xiaxia/nordic/LICENSE.txt', 'MIT License');
    put('expressive/vendor/xiaxia/nordic/card.html', '<div>no license header</div>');
    put('expressive/vendor/uiverse/LICENSE.txt', 'MIT License');
    put('expressive/vendor/uiverse/btn.html', '<button>no attribution</button>');
    put('THIRD-PARTY-NOTICES.md', '# Notices\n');
    const hits = checkVendorAttribution(dir);
    assert.ok(hits.some((h) => h.includes('xiaxia/nordic/card.html 缺少逐组件 MIT 文件头')));
    assert.ok(hits.some((h) => h.includes('uiverse/btn.html 缺少原作者署名')));
    assert.ok(hits.some((h) => h.includes('uiverse/btn.html 缺少 MIT 标注')));
    assert.ok(hits.some((h) => h.includes('THIRD-PARTY-NOTICES.md 未标注 Uiverse')));

    put('expressive/vendor/xiaxia/nordic/card.html', '<!-- MIT License\nCopyright (c) 2026 夏夏的AI灵感 -->\n<div>ok</div>');
    put('expressive/vendor/uiverse/btn.html', '<!-- From Uiverse.io by someone · MIT -->\n<button>ok</button>');
    put('THIRD-PARTY-NOTICES.md', '# Notices\nUiverse MIT\n');
    assert.deepEqual(checkVendorAttribution(dir), []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('表现层 HTML 内联样式同样被检查，script 内文本忽略', () => {
  const html =
    '<style>.a{font-size:8px}</style><div style="color:#000"></div>' +
    '<script>var x="color: #fff; border-radius: 9px"</script>';
  const hits = scanExpressiveCss(html, { html: true });
  assert.equal(hits.length, 2);
});
