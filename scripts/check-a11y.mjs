#!/usr/bin/env node
/**
 * check-a11y.mjs — 用 axe-core 对规范自带的页面做无障碍扫描（可选依赖：playwright-core + axe-core）。
 *
 * 用法：
 *   node scripts/check-a11y.mjs                  # 与 a11y-baseline.json 对比，只报新增违规
 *   CHROMIUM_PATH=/usr/bin/chromium node scripts/check-a11y.mjs   # 复用系统 Chromium，无需下载浏览器
 *   node scripts/check-a11y.mjs --update-baseline
 *   node scripts/check-a11y.mjs --json
 *
 * 扫描范围：index.html / presets.html / showcase.html / examples/example.html（浅色与深色各一遍）。
 * 只报 serious / critical 两档；存量问题记在基线里，不再失败；新增一条严重违规退出码 1。
 * 其余门禁（contrast / check-* / audit / 单测）仍为零依赖，不需要安装本脚本的依赖。
 */
import http from 'node:http';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = ['index.html', 'presets.html', 'showcase.html', 'examples/example.html'];
const THEMES = ['light', 'dark'];
const IMPACTS = new Set(['serious', 'critical']);
const BASELINE = path.join(ROOT, 'a11y-baseline.json');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const rel = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
      const file = path.join(ROOT, path.normalize(rel));
      if (!file.startsWith(ROOT) || !existsSync(file)) {
        res.writeHead(404);
        res.end('not found');
        return;
      }
      res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
      res.end(readFileSync(file));
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

function fingerprint(v) {
  return `${v.page}|${v.theme}|${v.id}|${v.impact}`;
}

function countByFingerprint(violations) {
  const counts = {};
  for (const v of violations) {
    const k = fingerprint(v);
    counts[k] = (counts[k] || 0) + 1;
  }
  return counts;
}

function diffBaseline(violations, baseline) {
  const base = (baseline && baseline.counts) || {};
  const seen = {};
  const fresh = [];
  for (const v of violations) {
    const k = fingerprint(v);
    seen[k] = (seen[k] || 0) + 1;
    if (seen[k] > (base[k] || 0)) fresh.push(v);
  }
  let resolved = 0;
  for (const [k, n] of Object.entries(base)) resolved += Math.max(0, n - (seen[k] || 0));
  return { fresh, baselined: violations.length - fresh.length, resolved };
}

async function main() {
  let chromium;
  let axeSource;
  try {
    ({ chromium } = await import('playwright-core'));
    axeSource = readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
  } catch {
    console.error('check-a11y 需要可选依赖：npm install（playwright-core + axe-core）；其余门禁无需安装。');
    process.exit(2);
  }

  const { server, port } = await serve();
  const browser = await chromium.launch({
    args: ['--no-sandbox'],
    ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
  });
  const violations = [];
  try {
    for (const rel of PAGES) {
      if (!existsSync(path.join(ROOT, rel))) continue;
      for (const theme of THEMES) {
        const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
        // 用减弱动态模式扫描：动画展开中的半透明文字会被 axe 误判为对比度不足
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto(`http://127.0.0.1:${port}/${rel}`, { waitUntil: 'load' });
        await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
        await page.waitForTimeout(120);
        await page.evaluate(axeSource);
        const res = await page.evaluate(() =>
          window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } }),
        );
        for (const v of res.violations) {
          if (!IMPACTS.has(v.impact)) continue;
          for (const node of v.nodes) {
            violations.push({
              page: rel,
              theme,
              id: v.id,
              impact: v.impact,
              help: v.help,
              target: node.target.join(' '),
            });
          }
        }
        await page.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  if (process.argv.includes('--update-baseline')) {
    writeFileSync(BASELINE, JSON.stringify({ generatedAt: new Date().toISOString(), counts: countByFingerprint(violations) }, null, 2) + '\n');
    console.log(`已更新基线 ${path.relative(ROOT, BASELINE)}：${violations.length} 条 serious / critical`);
    return;
  }

  const baseline = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')) : { counts: {} };
  const diff = diffBaseline(violations, baseline);
  const fresh = diff.fresh;

  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({ total: violations.length, fresh: fresh.length, resolved: diff.resolved, violations: fresh }, null, 2));
  } else {
    const grouped = new Map();
    for (const v of fresh) {
      const key = `${v.page} [${v.theme}] ${v.id} (${v.impact}) — ${v.help}`;
      grouped.set(key, [...(grouped.get(key) || []), v.target]);
    }
    for (const [key, targets] of grouped) {
      console.log(`${key}`);
      for (const t of [...new Set(targets)].slice(0, 4)) console.log(`    ${t}`);
    }
    console.log(`\n扫描 ${PAGES.length} 页 × ${THEMES.length} 主题：${violations.length} 条 serious / critical，新增 ${fresh.length} 条，基线内 ${diff.baselined} 条${diff.resolved ? `，已消除 ${diff.resolved} 条` : ''}`);
  }
  process.exit(fresh.length ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e);
    process.exit(2);
  });
}
