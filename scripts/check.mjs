// Static lint for themes and docs. Node stdlib only.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const err = (msg) => errors.push(msg);

// ---- registry ----
const sandbox = { window: {} };
runInNewContext(readFileSync(join(root, 'themes/registry.js'), 'utf8'), sandbox);
const registry = sandbox.window.THEMES;
const STATUSES = ['seed', 'brief', 'approved', 'built'];
if (!Array.isArray(registry)) {
  err('registry: window.THEMES is not an array');
} else {
  const ids = new Set();
  const dirs = new Set();
  for (const t of registry) {
    const at = `registry ${t?.id}`;
    if (!/^\d{2}$/.test(t.id)) err(`${at}: id must be a 2-digit string`);
    if (typeof t.dir !== 'string' || !t.dir.startsWith(`${t.id}-`)) err(`${at}: dir must start with "${t.id}-"`);
    if (typeof t.name !== 'string' || !t.name.trim()) err(`${at}: name is empty`);
    if (!STATUSES.includes(t.status)) err(`${at}: status must be one of ${STATUSES.join(', ')}`);
    if (ids.has(t.id)) err(`${at}: duplicate id`);
    if (dirs.has(t.dir)) err(`${at}: duplicate dir ${t.dir}`);
    ids.add(t.id);
    dirs.add(t.dir);
    if (t.palette !== undefined && !(Array.isArray(t.palette) && t.palette.every((c) => /^#[0-9a-f]{3,8}$/i.test(c)))) {
      err(`${at}: palette must be an array of hex strings`);
    }
  }
}

// ---- themes ----
const all = Array.isArray(registry) ? registry : [];
const wanted = process.argv.slice(2);
for (const id of wanted) if (!all.some((t) => t.id === id)) err(`no registry entry for id ${id}`);
const selected = wanted.length ? all.filter((t) => wanted.includes(t.id)) : all;

const HEADINGS = ['Seed', 'Concept', 'Look', 'Pages', 'Transition storyboard', 'Mechanism', 'Reduced motion', 'Reuse', 'Risks'];
const CODE_FILES = ['index.html', 'theme.css', 'transition.css', 'transition.js'];
const ALLOWED_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'www.w3.org'];

for (const t of selected) {
  const dir = join(root, 'themes', t.dir);
  const at = t.dir;
  if (!existsSync(dir)) {
    err(`${at}: folder missing`);
    continue;
  }

  if (t.status !== 'seed') {
    const briefPath = join(dir, 'BRIEF.md');
    if (!existsSync(briefPath)) {
      err(`${at}: BRIEF.md missing`);
    } else {
      const brief = readFileSync(briefPath, 'utf8');
      if (!brief.split(/\r?\n/)[0].startsWith(`# ${t.id} · `)) err(`${at}: BRIEF.md first line must start with "# ${t.id} · "`);
      const lines = brief.split(/\r?\n/).map((l) => l.trim());
      for (const h of HEADINGS) if (!lines.includes(`## ${h}`)) err(`${at}: BRIEF.md missing heading "## ${h}"`);
    }
  }

  if (!existsSync(join(dir, 'index.html')) && t.status !== 'built') continue;

  const missing = CODE_FILES.filter((f) => !existsSync(join(dir, f)));
  for (const f of missing) err(`${at}: ${f} missing`);
  if (missing.length) continue;
  if (t.status === 'built' && !existsSync(join(dir, 'preview.png'))) err(`${at}: preview.png missing`);

  const src = Object.fromEntries(CODE_FILES.map((f) => [f, readFileSync(join(dir, f), 'utf8')]));
  const html = src['index.html'];

  const slugs = [];
  for (const m of html.matchAll(/<template\b([^>]*)>([\s\S]*?)<\/template>/gi)) {
    const slug = m[1].match(/data-page="([^"]*)"/)?.[1];
    if (slug === undefined) continue;
    if (slugs.includes(slug)) err(`${at}: duplicate page slug "${slug}"`);
    slugs.push(slug);
    if (!/data-title="[^"]+"/.test(m[1])) err(`${at}: page "${slug}" has no data-title`);
    const h1s = (m[2].match(/<h1[\s>]/gi) ?? []).length;
    if (h1s !== 1) err(`${at}: page "${slug}" has ${h1s} <h1> (need exactly 1)`);
  }
  if (slugs.length < 4) err(`${at}: ${slugs.length} pages (need at least 4)`);
  for (const m of html.matchAll(/href="#\/([^"]*)"/g)) {
    if (!slugs.includes(m[1])) err(`${at}: link #/${m[1]} targets no page`);
  }
  if (!html.includes('href="../../shared/hud.css"')) err(`${at}: index.html must link ../../shared/hud.css`);
  const scripts = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]);
  const order = ['../registry.js', '../../shared/transit.js', 'transition.js'].map((s) => scripts.indexOf(s));
  if (order.some((i) => i < 0) || order[0] > order[1] || order[1] > order[2]) {
    err(`${at}: index.html must load ../registry.js, ../../shared/transit.js, transition.js in that order`);
  }

  let families = 0;
  let bytes = 0;
  for (const f of CODE_FILES) {
    bytes += statSync(join(dir, f)).size;
    for (const m of src[f].matchAll(/(https?:)?\/\/([a-z0-9-]+(?:\.[a-z0-9-]+)*)/gi)) {
      // a bare "//word" without a dot is a comment, not a host
      if (!m[1] && !m[2].includes('.')) continue;
      if (!ALLOWED_HOSTS.includes(m[2].toLowerCase())) err(`${at}: ${f} uses external URL ${m[0]}`);
    }
    for (const m of src[f].matchAll(/fonts\.googleapis\.com[^"')\s]*/g)) {
      const n = (m[0].match(/family=/g) ?? []).length;
      families += n;
      if (n && !m[0].includes('display=swap')) err(`${at}: ${f} Google Fonts URL lacks display=swap`);
    }
  }
  if (families > 2) err(`${at}: ${families} Google Fonts families (max 2)`);
  if (bytes > 100 * 1024) err(`${at}: code files total ${Math.round(bytes / 1024)} KB (max 100 KB)`);
  if (!/prefers-reduced-motion/.test(src['theme.css'] + src['transition.css'])) err(`${at}: no prefers-reduced-motion rule in theme.css or transition.css`);
  const inline = [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join('\n');
  for (const [where, code] of [['transition.js', src['transition.js']], ['inline <script> in index.html', inline]]) {
    for (const m of code.matchAll(/\b(setTimeout|setInterval)\s*\(/g)) err(`${at}: ${where} must not use ${m[1]}`);
  }
  // The ghost clone of the old page is not the outlet, so `[data-outlet] …` rules would not style it.
  for (const f of ['theme.css', 'transition.css']) {
    for (const m of src[f].replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{/g)) {
      for (const sel of m[1].split(',')) {
        if (/\[data-outlet\][^{,]*\s+[^\s{,]/.test(sel.trim())) err(`${at}: ${f} has a descendant selector after [data-outlet]: ${sel.trim()}`);
      }
    }
  }
}

// ---- docs ----
const SKIP = new Set(['node_modules', 'test-results', '.git']);
const mdFiles = readdirSync(root, { recursive: true })
  .filter((p) => p.endsWith('.md') && !p.split(/[\\/]/).some((s) => SKIP.has(s)))
  .map((p) => join(root, p));

// Markdown text with fenced code blocks removed.
const prose = (file) => {
  let fenced = false;
  return readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .filter((line) => {
      if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
      return !fenced && !/^\s*(```|~~~)/.test(line);
    })
    .join('\n');
};

const anchorCache = new Map();
const anchorsOf = (file) => {
  if (!anchorCache.has(file)) {
    const seen = new Map();
    const set = new Set();
    for (const m of prose(file).matchAll(/^#{1,6}\s+(.+?)\s*#*\s*$/gm)) {
      const base = m[1]
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/[`*]/g, '')
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s_-]/gu, '')
        .replace(/\s/g, '-');
      const n = seen.get(base) ?? 0;
      seen.set(base, n + 1);
      set.add(n ? `${base}-${n}` : base);
    }
    anchorCache.set(file, set);
  }
  return anchorCache.get(file);
};

for (const file of mdFiles) {
  const rel = file.slice(root.length + 1);
  const text = prose(file).replace(/`[^`\n]*`/g, '');
  for (const m of text.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
    const link = m[1];
    if (/^[a-z][a-z0-9+.-]*:/i.test(link)) continue;
    const [pathPart, anchor] = link.split('#');
    let target = file;
    if (pathPart) {
      try {
        target = resolve(dirname(file), decodeURIComponent(pathPart));
      } catch {
        target = resolve(dirname(file), pathPart);
      }
      if (!existsSync(target)) {
        err(`${rel}: broken link ${link}`);
        continue;
      }
    }
    if (anchor && target.endsWith('.md') && !anchorsOf(target).has(anchor.toLowerCase())) err(`${rel}: no heading for anchor ${link}`);
  }
}

for (const e of errors) console.error(`ERROR ${e}`);
console.log(`themes checked: ${selected.length} | docs: ${mdFiles.length} | errors: ${errors.length}`);
process.exit(errors.length ? 1 : 0);
