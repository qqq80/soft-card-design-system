#!/usr/bin/env node
/**
 * check-backkey-runtime.mjs — 逐层返回回归（可选依赖：playwright-core）。
 *
 * 以 window.DS_LAYERS 作为唯一数据源：对清单中每一层调用 open() → dsCanGoBack() →
 * dsBack() → isOpen()/dsCanGoBack() 断言，最后断言一级首页 dsBack() 返回 false。
 * 同时验证 A7 同步时序：每次叠层开关后 window.dsNotifyBack() 触发壳桥 dsBackBridge.sync()。
 *
 * 用法：
 *   node scripts/check-backkey-runtime.mjs [页面相对路径]
 *   CHROMIUM_PATH=/usr/bin/chromium node scripts/check-backkey-runtime.mjs examples/example.html
 */
import http from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGE = process.argv[2] || 'examples/example.html';
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };

function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const rel = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
      const file = path.join(ROOT, path.normalize(rel));
      if (!file.startsWith(ROOT) || !existsSync(file)) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
      res.end(readFileSync(file));
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

const { chromium } = await import('playwright-core');
const browser = await chromium.launch({
  ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
  args: ['--no-sandbox'],
});
const { server, port } = await serve();
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`http://127.0.0.1:${port}/${PAGE}`, { waitUntil: 'load' });

  const result = await page.evaluate(() => {
    const out = { checks: [], layers: [] };
    const layers = window.DS_LAYERS;
    if (!Array.isArray(layers) || !layers.length) {
      out.checks.push('FAIL 缺少非空 window.DS_LAYERS');
      return out;
    }
    for (const l of layers) {
      const dom = document.querySelector(`[data-ds-layer="${l.id}"]`);
      if (!dom) out.checks.push(`FAIL 清单层 ${l.id} 在 DOM 中找不到 data-ds-layer`);
      if (typeof l.isOpen !== 'function' || typeof l.close !== 'function') {
        out.checks.push(`FAIL 清单层 ${l.id} 缺少 isOpen / close`);
      }
    }
    if (out.checks.length) return out;

    if (out.checks.length) return out;

    // A7 注入壳同步桥替身，断言叠层变化会触发 dsNotifyBack() → dsBackBridge.sync()
    window.dsBackBridge = { syncCount: 0, sync: function () { this.syncCount++; } };
    if (typeof window.dsNotifyBack !== 'function') {
      out.checks.push('FAIL 缺少 window.dsNotifyBack()，页内叠层变化无法同步壳拦截态');
    } else {
      var before = window.dsBackBridge.syncCount;
      window.dsNotifyBack();
      out.checks.push(window.dsBackBridge.syncCount > before
        ? 'ok 一级首页 dsNotifyBack() 触发 dsBackBridge.sync()'
        : 'FAIL dsNotifyBack() 未触发 dsBackBridge.sync()');
    }

    const homeBack = String(window.dsBack());
    out.checks.push(homeBack === 'false' ? 'ok 一级首页 dsBack() = false' : `FAIL 一级首页 dsBack() = ${homeBack}`);
    out.checks.push(window.dsCanGoBack() === false ? 'ok 一级首页 dsCanGoBack() = false' : 'FAIL 一级首页 dsCanGoBack() 应为 false');

    // 按清单顺序逐层打开 → 返回 → 断言关闭且未退出，并断言同步桥被调用
    for (const l of layers) {
      if (typeof l.open !== 'function') {
        out.checks.push(`SKIP 清单层 ${l.id} 未提供 open()，跳过运行时逐层回归`);
        continue;
      }
      const syncBeforeOpen = window.dsBackBridge.syncCount;
      l.open();
      const opened = l.isOpen();
      const syncAfterOpen = window.dsBackBridge.syncCount;
      const canBack = window.dsCanGoBack();
      const ret = String(window.dsBack());
      const closed = !l.isOpen();
      const syncAfterClose = window.dsBackBridge.syncCount;
      const pass = opened && canBack === true && ret === 'true' && closed
        && syncAfterOpen > syncBeforeOpen && syncAfterClose > syncAfterOpen;
      out.checks.push(`${pass ? 'ok' : 'FAIL'} 层 ${l.id}：open=${opened} dsCanGoBack=${canBack} dsBack=${ret} closed=${closed} sync=${syncAfterOpen - syncBeforeOpen}/${syncAfterClose - syncAfterOpen}`);
      out.layers.push(l.id);
    }
    const endCanBack = window.dsCanGoBack();
    out.checks.push(endCanBack === false ? 'ok 逐层返回后回到一级首页' : 'FAIL 逐层返回后 dsCanGoBack 仍为 true');
    return out;
  });

  for (const c of result.checks) console.log(c);
  if (result.checks.some((c) => c.startsWith('FAIL'))) errors.push(...result.checks.filter((c) => c.startsWith('FAIL')));
  console.log(`\n逐层返回回归：${result.layers.length} 层，${errors.length} 条失败`);
} finally {
  await browser.close();
  server.close();
}
process.exit(errors.length ? 1 : 0);
