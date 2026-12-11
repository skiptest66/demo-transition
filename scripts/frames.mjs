// Drives each built theme in a real browser, checks the transition behaviour and writes contact sheets.
import { chromium } from 'playwright-core';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runInNewContext } from 'node:vm';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sandbox = { window: {} };
runInNewContext(readFileSync(join(root, 'themes/registry.js'), 'utf8'), sandbox);
const registry = [...sandbox.window.THEMES];

const wanted = process.argv.slice(2);
const hasIndex = (t) => existsSync(join(root, 'themes', t.dir, 'index.html'));
const themes = wanted.length ? wanted.map((id) => registry.find((t) => t.id === id) ?? { id, dir: id, name: id, missing: true }) : registry.filter(hasIndex);
const hubFile = join(root, 'index.html');
if (!themes.length) console.log('no built themes');
if (!themes.length && !existsSync(hubFile)) process.exit(0);

async function launch() {
  for (const channel of ['msedge', 'chrome']) {
    try {
      return await chromium.launch({ channel, headless: true });
    } catch {
      /* try the next installed browser */
    }
  }
  throw new Error('No installed Edge or Chrome could be launched');
}

const browser = await launch();
const contexts = [];

// Opens a page; console errors and page errors go into `fails`, except Google Fonts loads (offline is fine).
async function open(url, fails, { viewport = { width: 1440, height: 900 }, reducedMotion, init } = {}) {
  const context = await browser.newContext({ viewport, reducedMotion });
  contexts.push(context);
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)\.com/.test(m.location().url ?? '')) fails.add(`console error: ${m.text().slice(0, 160)}`);
  });
  page.on('pageerror', (e) => fails.add(`page error: ${String(e.message).slice(0, 160)}`));
  await page.goto(url);
  return page;
}

// Waits until the outlet shows `slug` and no transition is running.
const settled = (page, slug, timeout) =>
  page.waitForFunction((s) => document.querySelector('[data-outlet]').dataset.page === s && !document.documentElement.hasAttribute('data-transit'), slug, { timeout });

// Two frames after fonts: a view transition started before the first paint captures a blank root.
async function ready(page) {
  await page.waitForSelector('[data-outlet] h1');
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  });
}

// Init script: counts runs (data-transit appearing) and records data-dir values, so a transition that starts and ends between polls is still seen.
const watch = () => {
  window.__dirs = [];
  window.__runs = 0;
  new MutationObserver((records) => {
    for (const r of records) if (r.attributeName === 'data-transit' && r.oldValue === null) window.__runs++;
    const d = document.documentElement.getAttribute('data-dir');
    if (d) window.__dirs.push(d);
  }).observe(document, { attributes: true, attributeOldValue: true, attributeFilter: ['data-dir', 'data-transit'], subtree: true });
};

// State that must be identical before the first and after each settled transition.
const snapshot = (page) =>
  page.evaluate(() => {
    const html = document.documentElement;
    return {
      bodyChildren: document.body.childElementCount,
      htmlAttrs: [...html.attributes].filter((a) => a.name !== 'data-vt' && a.name !== 'style').map((a) => a.name + '=' + a.value).sort(),
      htmlStyle: html.getAttribute('style') || '',
      bodyClass: document.body.className,
      outletStyle: document.querySelector('[data-outlet]').getAttribute('style') || '',
    };
  });

// Navigates to `slug` (by clicking a visible link when asked), then screenshots until the transition ends. The page needs the `watch` init script.
async function play(page, slug, byClick) {
  const runs = await page.evaluate(() => window.__runs);
  const link = page.locator(`a[href="#/${slug}"]:visible`).first();
  if (byClick && (await link.count())) await link.click({ timeout: 5000 });
  else await page.evaluate((s) => Transit.go(s), slug);
  await page.waitForFunction((n) => window.__runs > n, runs, { timeout: 1000 }).catch(() => {
    throw new Error('html[data-transit] did not appear within 1 s');
  });
  const frames = [];
  const t0 = Date.now();
  while (await page.evaluate(() => document.documentElement.hasAttribute('data-transit'))) {
    if (Date.now() - t0 > 60000) throw new Error('transition did not end within 60 s');
    const start = Date.now();
    const png = await page.screenshot();
    frames.push({ png, t: (start + Date.now()) / 2 - t0 });
  }
  frames.push({ png: await page.screenshot(), t: Date.now() - t0 });
  return frames;
}

// Screenshots take ~5x longer while many layers animate, so pick frames by elapsed time, not by index.
const at = (frames, f) => {
  const want = f * frames.at(-1).t;
  return frames.reduce((a, b) => (Math.abs(b.t - want) < Math.abs(a.t - want) ? b : a)).png;
};

const noGhost = async (page) => (await page.locator('[data-transit-ghost]').count()) === 0;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
let anyFailed = false;

for (const t of themes) {
  const fails = new Set();
  // A step failing must not hide the other checks.
  const step = async (name, fn) => {
    try {
      await fn();
    } catch (e) {
      fails.add(`${name}: ${e.message.split('\n')[0]}`);
    }
  };

  const dir = join(root, 'themes', t.dir);
  const out = join(root, 'test-results/frames', t.dir);
  const indexFile = join(dir, 'index.html');
  if (t.missing || !existsSync(indexFile)) {
    fails.add('no index.html');
  } else {
    const slugs = [...readFileSync(indexFile, 'utf8').matchAll(/<template\b[^>]*data-page="([^"]+)"/g)].map((m) => m[1]);
    const [first, target] = slugs;
    if (!target) fails.add('needs at least 2 <template data-page>');
    else {
      mkdirSync(out, { recursive: true });
      const url = (query) => `${pathToFileURL(indexFile).href}?${query}`;
      let desktop;
      let mobile;
      let fallback;
      const leftovers = async (page, base, label) => {
        const now = await snapshot(page);
        for (const k in base) if (JSON.stringify(now[k]) !== JSON.stringify(base[k])) fails.add(`${label}: leftover ${k} ${JSON.stringify(base[k])} -> ${JSON.stringify(now[k])}`);
      };

      await step('desktop', async () => {
        const page = await open(url('rate=0.1'), fails, { init: watch });
        await ready(page);
        const base = await snapshot(page);
        const frames = await play(page, target, true);
        desktop = [0, 1, 2, 3, 4, 5].map((i) => at(frames, i / 5));
        desktop.forEach((png, i) => writeFileSync(join(out, `f${i}.png`), png));
        if (!(await noGhost(page))) fails.add('desktop: ghost remains after the transition');
        if ((await page.evaluate(() => document.querySelector('[data-outlet]').dataset.page)) !== target) fails.add(`desktop: outlet is not on "${target}"`);
        await leftovers(page, base, 'desktop');
      });

      await step('mobile', async () => {
        const page = await open(url('rate=0.1'), fails, { viewport: { width: 390, height: 844 }, init: watch });
        await ready(page);
        const overflow = async (label) => {
          const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
          if (extra > 0) fails.add(`mobile: ${label} page ${extra} px wider than 390`);
        };
        await overflow('first');
        const frames = await play(page, target, false);
        await overflow('target');
        mobile = at(frames, 0.5);
        writeFileSync(join(out, 'm.png'), mobile);
      });

      // Slow motion keeps the fallback path on screen long enough to capture.
      await step('no view transitions', async () => {
        const page = await open(url('vt=0&rate=0.1'), fails, { init: watch });
        await ready(page);
        const base = await snapshot(page);
        const frames = await play(page, target, true);
        fallback = at(frames, 0.5);
        writeFileSync(join(out, 'fb.png'), fallback);
        await settled(page, target, 5000);
        if (!(await noGhost(page))) fails.add('no view transitions: ghost remains');
        await leftovers(page, base, 'no view transitions');
      });

      // shortcut: PNG size as a blank-frame proxy; upgrade to pixel variance if it misfires
      const blank = [...(desktop ?? []).map((png, i) => [`f${i}`, png]), ['m', mobile], ['fb', fallback]]
        .filter(([, png]) => png)
        .map(([name, png]) => ({ name, size: png.length, min: Math.round(25 * 1024 * (png.readUInt32BE(16) * png.readUInt32BE(20)) / (1440 * 900)) }))
        .filter((f) => f.size < f.min);
      if (blank.length) fails.add(`blank frames (bytes < min): ${blank.map((f) => `${f.name} ${f.size}<${f.min}`).join(', ')}`);

      if (desktop && mobile && fallback) {
        await step('sheet', async () => {
          const cells = [0, 20, 40, 60, 80, 100].map((p, i) => `<figure><img src="f${i}.png"><figcaption>${p}%</figcaption></figure>`).join('');
          writeFileSync(
            join(out, 'sheet.html'),
            `<!doctype html><meta charset="utf-8"><style>
body{margin:0;padding:16px;background:#151515;color:#eee;font:13px ui-monospace,monospace}
h1{font-size:16px;margin:0 0 12px}
.wrap{display:grid;grid-template-columns:1fr 300px;gap:16px;align-items:start}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.side{display:grid;gap:12px}
figure{margin:0}img{display:block;width:100%;border:1px solid #444}figcaption{padding:4px 0}
</style><h1>${t.id} · ${esc(t.name)}</h1>
<div class="wrap"><div class="grid">${cells}</div><div class="side"><figure><img src="m.png"><figcaption>mobile 390 px, mid-transition</figcaption></figure><figure><img src="fb.png"><figcaption>fallback ?vt=0, mid-transition</figcaption></figure></div></div>`,
          );
          const page = await browser.newPage({ viewport: { width: 1600, height: 800 } });
          await page.goto(pathToFileURL(join(out, 'sheet.html')).href);
          await page.waitForFunction(() => [...document.images].every((i) => i.complete));
          await page.screenshot({ path: join(out, 'sheet.png'), fullPage: true });
          await page.close();

          const preview = await browser.newPage({ viewport: { width: 720, height: 450 } });
          await preview.setContent(`<body style="margin:0"><img style="display:block;width:720px;height:450px" src="data:image/png;base64,${desktop[3].toString('base64')}">`);
          await preview.screenshot({ path: join(dir, 'preview.png') });
          await preview.close();
          const kb = statSync(join(dir, 'preview.png')).size / 1024;
          if (kb > 200) console.warn(`WARN ${t.dir}: preview.png is ${Math.round(kb)} KB (over 200 KB)`);
        });
      }

      await step('back', async () => {
        const page = await open(url('rate=1'), fails, { init: watch });
        await ready(page);
        const base = await snapshot(page);
        await page.locator(`a[href="#/${target}"]:visible`).first().click({ timeout: 5000 });
        await settled(page, target, 10000);
        await page.goBack();
        await settled(page, first, 10000);
        if (!(await page.evaluate(() => window.__dirs)).includes('back')) fails.add('back: data-dir never became "back"');
        await leftovers(page, base, 'back');
      });

      await step('reduced motion', async () => {
        const page = await open(url('rate=1'), fails, { reducedMotion: 'reduce' });
        await ready(page);
        await page.locator(`a[href="#/${target}"]:visible`).first().click({ timeout: 5000 });
        await page
          .waitForFunction((s) => document.querySelector('[data-outlet]').dataset.page === s, target, { timeout: 300 })
          .catch(() => {
            throw new Error(`outlet did not show "${target}" within 300 ms`);
          });
      });
    }
  }

  for (const c of contexts.splice(0)) await c.close();
  if (fails.size) anyFailed = true;
  console.log(fails.size ? `FAIL ${t.dir}: ${[...fails].join('; ')}` : `PASS ${t.dir}`);
}

if (existsSync(hubFile)) {
  const fails = new Set();
  try {
    const page = await open(pathToFileURL(hubFile).href, fails);
    await page.evaluate(() => document.fonts.ready);
    mkdirSync(join(root, 'test-results/frames'), { recursive: true });
    await page.screenshot({ path: join(root, 'test-results/frames/hub.png') });
  } catch (e) {
    fails.add(e.message.split('\n')[0]);
  }
  if (fails.size) anyFailed = true;
  console.log(fails.size ? `FAIL hub: ${[...fails].join('; ')}` : 'PASS hub');
}

await browser.close();
process.exit(anyFailed ? 1 : 0);
