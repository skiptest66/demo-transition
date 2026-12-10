// Focus pull: the old page is cut into concentric barrels that twist about the click point,
// fall away outward and uncover the new page. Back retracts them into the point they came from.
(function () {
  const RING_MS = 470;     // one barrel's move
  const LEAD_MS = 150;     // anticipation before the first barrel moves
  const STAGGER_MS = 320;  // delay between the innermost and outermost barrel
  const TOTAL_MS = 1000;
  const LASH_DEG = 2.5;
  const EASE_FOCUS = 'cubic-bezier(0.7, 0, 0.2, 1)';
  const EASE_SETTLE = 'cubic-bezier(0.2, 0.7, 0.2, 1)';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  let rig = null;

  const div = (cls, parent) => {
    const el = document.createElement('div');
    el.className = cls;
    parent.append(el);
    return el;
  };

  Transit.start({
    mode: 'dom',

    // Cut the frozen old page into n annuli, each with its own bezel, then add reticle and flare.
    prepare(ctx) {
      const { ghost, origin } = ctx;
      const w = innerWidth, h = innerHeight;
      const n = w < 640 ? 6 : 9;
      const R = Math.hypot(Math.max(origin.x, w - origin.x), Math.max(origin.y, h - origin.y));
      const page = ghost.firstElementChild;
      const svg = document.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('class', 'rig-svg');
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.setAttribute('aria-hidden', 'true');

      const rings = [];
      for (let i = 0; i < n; i++) {
        const r0 = (R * i) / n;
        const r1 = i === n - 1 ? R * 2 : (R * (i + 1)) / n;
        const ring = div('ring', ghost);
        ring.style.setProperty('--r0', i === 0 ? '-1px' : `${r0}px`);
        ring.style.setProperty('--r1', `${r1}px`);
        const inner = div('ring-in', ring);
        const copy = i === 0 ? page : page.cloneNode(true);
        [copy, ...copy.querySelectorAll('[id]')].forEach((el) => el.removeAttribute('id'));
        copy.setAttribute('inert', '');
        inner.append(copy);

        const g = document.createElementNS(SVG_NS, 'g');
        ['bezel-line', 'bezel-ticks'].forEach((cls) => {
          const c = document.createElementNS(SVG_NS, 'circle');
          c.setAttribute('class', cls);
          c.setAttribute('cx', origin.x);
          c.setAttribute('cy', origin.y);
          c.setAttribute('r', Math.min(r1, R));
          g.append(c);
        });
        svg.append(g);
        rings.push({ ring, inner, g });
      }
      ghost.append(svg);

      // The clones restart ambient loops; carry the live dial phase over so nothing jumps.
      const live = ctx.outlet.querySelectorAll('.dial');
      if (live.length) {
        ghost.querySelectorAll('.dial').forEach((el, i) => {
          const a = live[i % live.length].getAnimations()[0];
          el.style.animationDelay = `-${(a && a.currentTime) || 0}ms`;
        });
      }

      rig = { rings, reticle: div('reticle', ghost), flare: div('flare', ghost) };
      rig.reticle.setAttribute('aria-hidden', 'true');
      rig.flare.setAttribute('aria-hidden', 'true');
    },

    animate(ctx) {
      const back = ctx.dir === 'back';
      const { rings, reticle, flare } = rig;
      const n = rings.length;
      const done = [];
      const run = (el, keyframes, options) => done.push(el.animate(keyframes, { fill: 'both', ...options }).finished);

      rings.forEach(({ ring, inner, g }, i) => {
        const k = (i * 8) / (n - 1);               // position on the 9-ring scale
        const start = LEAD_MS + (STAGGER_MS * (back ? n - 1 - i : i)) / (n - 1);
        const total = start + RING_MS;
        const sign = (i % 2 ? -1 : 1) * (back ? -1 : 1);
        const pose = `rotate(${-sign * LASH_DEG}deg) scale(1)`;
        const turn = [
          { transform: 'rotate(0deg) scale(1)', offset: 0, easing: 'ease-out' },
          { transform: pose, offset: LEAD_MS / total, easing: 'linear' },
          { transform: pose, offset: start / total, easing: EASE_FOCUS },
          { transform: `rotate(${sign * (22 + 7 * k)}deg) scale(${back ? 0.9 : 1.1})`, offset: 1 },
        ];
        const fade = (from) => [
          { opacity: from, offset: 0 },
          { opacity: 1, offset: LEAD_MS / total },
          { opacity: 1, offset: (start + RING_MS * 0.15) / total },
          { opacity: 0, offset: (start + RING_MS * 0.85) / total },
          { opacity: 0, offset: 1 },
        ];
        run(inner, turn, { duration: total });
        run(ring, fade(1), { duration: total });
        run(g, turn, { duration: total });
        run(g, fade(0), { duration: total });
      });

      // Reticle: forward it marks where the glass opens, back it locks on at the very end.
      run(reticle, back
        ? [{ transform: 'scale(1.8)', opacity: 0, offset: 0 }, { transform: 'scale(1.8)', opacity: 0, offset: 0.85, easing: EASE_SETTLE }, { transform: 'scale(1)', opacity: 1, offset: 0.96 }, { transform: 'scale(1)', opacity: 0, offset: 1 }]
        : [{ transform: 'scale(0.4)', opacity: 0, offset: 0, easing: EASE_SETTLE }, { transform: 'scale(1)', opacity: 1, offset: 0.15 }, { transform: 'scale(1)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)', opacity: 0, offset: 1 }],
      { duration: TOTAL_MS });

      // Anamorphic flare: one low pass through the axis.
      const flareMs = back ? 950 : 700;
      const [grow, peak] = back ? [400, 700] : [150, 450];
      run(flare, [
        { transform: 'scaleX(0)', opacity: 0, offset: 0 },
        { transform: 'scaleX(0)', opacity: 0.9, offset: grow / flareMs, easing: EASE_FOCUS },
        { transform: 'scaleX(1)', opacity: 0.9, offset: peak / flareMs },
        { transform: 'scaleX(1)', opacity: 0, offset: 1 },
      ], { duration: flareMs });

      // New page unwinds about the same axis.
      const box = ctx.outlet.getBoundingClientRect();
      ctx.outlet.style.transformOrigin = `${ctx.origin.x - box.left}px ${ctx.origin.y - box.top}px`;
      run(ctx.outlet, [
        { transform: `rotate(${back ? 2.2 : -2.2}deg) scale(1.04)` },
        { transform: 'none' },
      ], { duration: TOTAL_MS, easing: EASE_SETTLE });

      return Promise.all(done);
    },

    cleanup(ctx) {
      ctx.outlet.getAnimations().forEach((a) => a.cancel());
      ctx.outlet.style.transformOrigin = '';
      rig = null;
    },
  });
})();
