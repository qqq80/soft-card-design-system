#!/usr/bin/env node
/**
 * check-layout.mjs — 轻量布局回归（可选依赖：playwright-core）。
 *
 * 用法：
 *   node scripts/check-layout.mjs
 *   CHROMIUM_PATH=/usr/bin/chromium node scripts/check-layout.mjs   # 复用系统 Chromium
 *   node scripts/check-layout.mjs --json
 *
 * 在 320 / 390 / 1280 宽度 × 浅深 × 常规/大字（html[data-bigfont]）下加载四张自带页面，
 * 断言无横向溢出（scrollWidth ≤ innerWidth + 1）且页面内容已渲染。
 * 不截图、不做像素 diff，成本远低于视觉基线，专门拦住「改 CSS 把窄屏撑破」。
 */
import http from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = ['index.html', 'presets.html', 'showcase.html', 'examples/example.html'];
const WIDTHS = [320, 390, 1280];
const THEMES = ['light', 'dark'];
const BIGFONTS = [false, true];
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.json': 'application/json; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
};

function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const rel = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
      const file = path.join(ROOT, path.normalize(rel));
      if (!file.startsWith(ROOT) || !existsSync(file)) {
        res.writeHead(404); res.end('not found'); return;
      }
      res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
      res.end(readFileSync(file));
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

async function main() {
  let chromium;
  try {
    ({ chromium } = await import('playwright-core'));
  } catch {
    console.error('check-layout 需要可选依赖：npm install（playwright-core）；其余门禁无需安装。');
    process.exit(2);
  }
  const { server, port } = await serve();
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--no-sandbox'],
  });
  const failures = [];
  let total = 0;
  try {
    for (const pageFile of PAGES) {
      for (const width of WIDTHS) {
        const page = await browser.newPage({ viewport: { width, height: 800 } });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        for (const theme of THEMES) {
          for (const bigfont of BIGFONTS) {
            total += 1;
            await page.goto(`http://127.0.0.1:${port}/${pageFile}`, { waitUntil: 'load' });
            await page.evaluate(({ theme, bigfont }) => {
              document.documentElement.dataset.theme = theme;
              if (bigfont) document.documentElement.setAttribute('data-bigfont', '');
              else document.documentElement.removeAttribute('data-bigfont');
            }, { theme, bigfont });
            const r = await page.evaluate(() => ({
              scrollWidth: document.documentElement.scrollWidth,
              innerWidth: window.innerWidth,
              textLen: document.body.innerText.trim().length,
            }));
            if (r.scrollWidth > r.innerWidth + 1 || r.textLen < 50) {
              failures.push({
                page: pageFile, width, theme, bigfont: bigfont ? '大字' : '常规',
                scrollWidth: r.scrollWidth, innerWidth: r.innerWidth, textLen: r.textLen,
              });
            }
          }
        }
        await page.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({ ok: failures.length === 0, total, failures }, null, 2));
  } else if (failures.length) {
    console.error(`${total} 组布局检查，${failures.length} 组未通过：`);
    for (const f of failures) {
      console.error(`  · ${f.page} @ ${f.width}px / ${f.theme} / ${f.bigfont}：scrollWidth ${f.scrollWidth} > innerWidth ${f.innerWidth}，文本 ${f.textLen}`);
    }
  } else {
    console.log(`${PAGES.length} 页 × ${WIDTHS.length} 宽 × ${THEMES.length} 主题 × ${BIGFONTS.length} 字阶 = ${total} 组，0 处横向溢出`);
  }
  process.exit(failures.length ? 1 : 0);
}

main();
