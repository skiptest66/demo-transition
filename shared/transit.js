// Shared transition engine. Contract: docs/ENGINE.md. Classic script, works from file://.
(function () {
  'use strict';

  const root = document.documentElement;
  const query = new URLSearchParams(location.search);
  const pages = new Map(); // slug -> <template>
  let hooks = {};
  let outlet, first, originalTitle, vtOn;
  let cur; // slug on screen
  let target; // slug of the latest request, so a double click never pushes twice
  let index = 0; // history index of the current entry
  let entryOrigin; // origin stored with the current entry
  let busy = false;
  let queued = null; // [to, dir, origin], last request wins

  const center = () => ({ x: innerWidth / 2, y: innerHeight / 2 });
  const hashSlug = () => (location.hash.startsWith('#/') ? location.hash.slice(2) : '');

  function readRate() {
    let v = parseFloat(query.get('rate'));
    if (!(v > 0)) {
      try { v = parseFloat(sessionStorage.getItem('transit-rate')); } catch (e) { /* storage blocked */ }
    }
    return v > 0 ? Math.min(1, Math.max(0.05, v)) : 1;
  }

  // Same swap on every path. `focus` is false only for the first render.
  function swap(to, focus) {
    outlet.replaceChildren(pages.get(to).content.cloneNode(true));
    outlet.dataset.page = to;
    for (const a of document.querySelectorAll('a[href^="#/"]')) {
      if (a.getAttribute('href') === '#/' + to) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    document.title = pages.get(to).dataset.title + ' — ' + originalTitle;
    scrollTo({ top: 0, left: 0, behavior: 'instant' });
    const h1 = outlet.querySelector('h1');
    if (focus && h1) {
      h1.tabIndex = -1;
      h1.focus({ preventScroll: true });
    }
    cur = to;
  }

  function makeGhost() {
    const r = outlet.getBoundingClientRect();
    const clone = outlet.cloneNode(true);
    clone.removeAttribute('data-outlet');
    clone.removeAttribute('id');
    Object.assign(clone.style, {
      position: 'absolute', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px',
      margin: '0', boxSizing: 'border-box',
    });
    const ghost = document.createElement('div');
    ghost.setAttribute('data-transit-ghost', '');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.inert = true;
    ghost.append(clone);
    document.body.append(ghost);
    return ghost;
  }

  async function run(to, dir, origin) {
    busy = true;
    const rate = readRate();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = { from: cur, to, dir, origin, outlet, ghost: null, vt: null, rate, reducedMotion: false };
    const ms = 4000 / rate;
    let swapped = false, over = false, raf = 0, timer = 0;

    const doSwap = () => { swapped = true; swap(to, true); };
    const applyRate = () => {
      for (const a of document.getAnimations()) if (a.playbackRate !== rate) a.playbackRate = rate;
    };
    const tick = () => { applyRate(); raf = requestAnimationFrame(tick); };

    root.dataset.transit = reduced ? 'reduced' : 'run';
    root.dataset.dir = dir;
    root.dataset.from = ctx.from;
    root.dataset.to = to;
    root.style.setProperty('--ox', Math.round(origin.x) + 'px');
    root.style.setProperty('--oy', Math.round(origin.y) + 'px');
    tick();

    try {
      await Promise.race([
        (async () => {
          if (reduced) {
            doSwap();
            applyRate();
            await Promise.allSettled(outlet.getAnimations().map((a) => a.finished));
          } else if (vtOn) {
            hooks.prepare?.(ctx);
            const vt = document.startViewTransition(() => {
              if (swapped) return; // recovery already swapped
              doSwap();
              hooks.swapped?.(ctx);
            });
            ctx.vt = vt;
            vt.updateCallbackDone.catch(() => {}); // failures surface through vt.finished
            let animated = true;
            try { await vt.ready; } catch (e) { animated = false; /* skipped or failed: no pseudo-elements to animate, finished decides */ }
            if (over) return;
            applyRate();
            await Promise.all([animated && hooks.animate?.(ctx), vt.finished]);
          } else {
            ctx.ghost = makeGhost();
            hooks.prepare?.(ctx);
            doSwap();
            hooks.swapped?.(ctx);
            await (hooks.mode === 'dom' ? hooks.animate?.(ctx) : hooks.fallback?.(ctx));
          }
        })(),
        new Promise((_, reject) => { timer = setTimeout(reject, ms, `transition exceeded ${ms}ms`); }),
      ]);
    } catch (e) {
      console.error('[transit]', e);
      ctx.vt?.skipTransition();
      if (!swapped) doSwap();
    } finally {
      over = true;
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      ctx.ghost?.remove();
      if (!reduced) {
        try { hooks.cleanup?.(ctx); } catch (e) { console.error('[transit]', e); }
      }
      for (const k of ['transit', 'dir', 'from', 'to']) delete root.dataset[k];
      root.style.removeProperty('--ox');
      root.style.removeProperty('--oy');
      busy = false;
    }

    if (queued) {
      const next = queued;
      queued = null;
      show(...next);
    }
  }

  function show(to, dir, origin) {
    target = to;
    if (busy) queued = [to, dir, origin];
    else if (to !== cur) run(to, dir, origin);
  }

  function push(slug, origin) {
    if (!pages.has(slug) || slug === target) return;
    history.pushState({ transit: ++index, ox: origin.x, oy: origin.y }, '', '#/' + slug);
    entryOrigin = origin;
    show(slug, 'forward', origin);
  }

  function onClick(e) {
    const a = e.target.closest && e.target.closest('a[href^="#/"]');
    if (!a || e.defaultPrevented || e.button !== 0 || a.target === '_blank') return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const slug = a.getAttribute('href').slice(2);
    if (!pages.has(slug)) return;
    e.preventDefault();
    let origin = { x: e.clientX, y: e.clientY };
    if (e.detail === 0) {
      const r = a.getBoundingClientRect();
      origin = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    push(slug, origin);
  }

  function onPopState() {
    if (location.hash && !location.hash.startsWith('#/')) return; // in-page anchor, not a route
    const s = history.state;
    const slug = pages.has(hashSlug()) ? hashSlug() : first;
    let dir = 'forward';
    let origin;
    if (s && typeof s.transit === 'number') {
      origin = { x: s.ox, y: s.oy };
      if (s.transit < index) { dir = 'back'; origin = entryOrigin; }
      index = s.transit;
      entryOrigin = { x: s.ox, y: s.oy };
    } else {
      origin = entryOrigin = center();
      history.replaceState({ transit: ++index, ox: origin.x, oy: origin.y }, '');
    }
    show(slug, dir, origin);
  }

  function buildHud() {
    const all = window.THEMES || [];
    const me = all.find((t) => location.pathname.split('/').includes(t.dir));
    const cycle = all.filter((t) => t.status === 'built' || t === me);
    const hud = document.createElement('nav');
    hud.className = 'transit-hud';
    hud.setAttribute('aria-label', 'Demo controls');
    const add = (tag, text, attrs) => {
      const el = document.createElement(tag);
      el.textContent = text;
      for (const k in attrs) el.setAttribute(k, attrs[k]);
      hud.append(el);
      return el;
    };
    add('a', 'Specimens', { href: '../../index.html' });
    add('span', me ? me.id + ' · ' + me.name : originalTitle, { class: 'transit-hud-name' });
    if (me && cycle.length > 1) {
      const i = cycle.indexOf(me);
      const prev = cycle[(i - 1 + cycle.length) % cycle.length];
      const next = cycle[(i + 1) % cycle.length];
      add('a', '‹', { href: '../' + prev.dir + '/index.html', 'aria-label': 'Previous theme: ' + prev.name });
      add('a', '›', { href: '../' + next.dir + '/index.html', 'aria-label': 'Next theme: ' + next.name });
    }
    const slow = add('button', 'Slow-mo', { type: 'button', 'aria-pressed': String(readRate() < 1) });
    slow.addEventListener('click', () => {
      const on = slow.getAttribute('aria-pressed') !== 'true';
      slow.setAttribute('aria-pressed', String(on));
      try { sessionStorage.setItem('transit-rate', on ? '0.2' : '1'); } catch (e) { /* storage blocked */ }
    });
    document.body.append(hud);
  }

  window.Transit = {
    start(h) {
      hooks = h || {};
      outlet = document.querySelector('[data-outlet]');
      for (const t of document.querySelectorAll('template[data-page]')) pages.set(t.dataset.page, t);
      first = pages.keys().next().value;
      originalTitle = document.title;
      vtOn = hooks.mode !== 'dom' && typeof document.startViewTransition === 'function' && query.get('vt') !== '0';
      root.dataset.vt = vtOn ? '1' : '0';

      swap(pages.has(hashSlug()) ? hashSlug() : first, false);
      target = cur;
      const s = history.state;
      if (s && typeof s.transit === 'number') { // reload keeps its place in history
        index = s.transit;
        entryOrigin = { x: s.ox, y: s.oy };
      } else {
        entryOrigin = center();
        history.replaceState({ transit: 0, ox: entryOrigin.x, oy: entryOrigin.y }, '');
      }

      document.addEventListener('click', onClick);
      addEventListener('popstate', onPopState);
      buildHud();
    },
    go(slug) { push(slug, center()); },
    get current() { return cur; },
    get rate() { return readRate(); },
  };
})();
