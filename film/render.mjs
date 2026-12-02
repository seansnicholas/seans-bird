// Frame renderer for the Seans Bird film: Playwright captures window.seek(t)
// frame by frame. Run from film/:  node render.mjs probe | full
import { chromium } from 'playwright-core';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const DIR = process.cwd();
const mode = process.argv[2] || 'probe';
const W = 1080, H = 1920, FPS = 30, DUR = 25;
const CHROME = '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';

const MIME = { '.html': 'text/html', '.ttf': 'font/ttf', '.js': 'text/javascript', '.png': 'image/png' };
const server = http.createServer(async (req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'film.html';
  const p = path.join(DIR, urlPath);
  if (!p.startsWith(DIR) || !existsSync(p)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
  res.end(await readFile(p));
});
await new Promise((r) => server.listen(8766, '127.0.0.1', r));

const browser = await chromium.launch({
  executablePath: CHROME,
  args: ['--no-sandbox', '--force-color-profile=srgb', '--disable-threaded-animation',
    '--run-all-compositor-stages-before-draw', '--font-render-hinting=none'],
});
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await page.goto('http://127.0.0.1:8766/film.html');
await page.evaluate(() => document.fonts.ready);
await page.evaluate(() => { document.getAnimations().forEach((a) => a.pause()); });

async function shot(t, out) {
  await page.evaluate((tt) => window.seek(tt), t);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.screenshot({ path: out });
}

if (mode === 'probe') {
  mkdirSync('probe', { recursive: true });
  const times = [0.5, 2.5, 4.5, 7.0, 10.0, 13.5, 16.0, 18.5, 20.5];
  for (const t of times) {
    const name = 'probe/p' + String(Math.round(t * 10)).padStart(3, '0') + '.png';
    await shot(t, name);
    console.log('probe', t, '->', name);
  }
  const ev = await page.evaluate(() => window.__gameEvents());
  console.log('game events (9.5s of gameplay):', JSON.stringify(ev));
} else {
  mkdirSync('frames', { recursive: true });
  const n = DUR * FPS;
  for (let f = 0; f < n; f++) {
    await shot(f / FPS, 'frames/f' + String(f).padStart(4, '0') + '.png');
    if (f % 60 === 0) console.log('frame', f, '/', n);
  }
  console.log('done', n, 'frames');
}
await browser.close();
server.close();
