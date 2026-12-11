// Baukasten: the page is cut into 14 blocks of different mass. The old blocks fall out through the floor, supporters first,
// then the new page is dropped in and stacked up, each block settling with its own weight. Back turns gravity to the left.
(function () {
  // Cut map on a 12 x 8 unit grid, [x, y, w, h]. Block mass = area.
  const CUT = [[0, 0, 5, 2], [5, 0, 3, 3], [8, 0, 4, 2], [8, 2, 2, 3], [10, 2, 2, 3], [0, 2, 2, 3], [2, 2, 3, 2],
    [2, 4, 3, 1], [5, 3, 3, 2], [0, 5, 4, 3], [4, 5, 2, 3], [6, 5, 3, 2], [6, 7, 3, 1], [9, 5, 3, 3]];
  const COLS = 12, ROWS = 8;
  const AREA = CUT.map(([, , w, h]) => w * h);
  // ms: rattle ends and the first tier is released; time a block needs to fall one full viewport; where tiers land
  const RELEASE = 140, FALL_OLD = 340, FALL_NEW = 316, LAND = 700;
  const TIERS_OLD = 150, TIERS_NEW = 210; // all tiers share this much time, so deep stacks stay inside 1200 ms
  const GLANCE = 3 / 8; // share of the fall at which a block clips the one it rested on
  const PAD = 40; // blocks start and end this far outside the viewport
  const root = document.documentElement;
  const floor = document.querySelector('.stapel-floor');
  let layer;
  let oldBlocks;
  let newBlocks;

  // Which blocks each block rests on along gravity (down, or left for back), and its tier above the floor.
  function stack(down) {
    const rests = CUT.map(([x, y, w, h]) => CUT.flatMap(([X, Y, W, H], j) =>
      (down ? Y === y + h && X < x + w && X + W > x : X + W === x && Y < y + h && Y + H > y) ? [j] : []));
    const tier = [];
    const depth = (i) => (tier[i] ??= rests[i].length ? 1 + Math.max(...rests[i].map(depth)) : 0);
    CUT.forEach((_, i) => depth(i));
    return { rests, tier, top: Math.max(...tier) };
  }

  // Cut a page into 14 blocks inside `parent`. `src` is the clone to copy, `live` is laid out the same way on screen
  // and tells which sections are too far from a block to be worth painting.
  function cut(parent, src, live, W, H) {
    const rects = [...live.firstElementChild.children].map((e) => e.getBoundingClientRect());
    src.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
    return CUT.map(([x, y, w, h], i) => {
      const bx = Math.round(x * W / COLS), by = Math.round(y * H / ROWS);
      const bw = Math.round((x + w) * W / COLS) - bx, bh = Math.round((y + h) * H / ROWS) - by;
      const el = document.createElement('div');
      el.className = 'blk';
      Object.assign(el.style, { left: bx + 'px', top: by + 'px', width: bw + 0.5 + 'px', height: bh + 0.5 + 'px' });
      el.style.setProperty('--edge', `var(--stapel-edge-${i % 4 + 1})`);
      const page = src.cloneNode(true);
      Object.assign(page.style, { left: parseFloat(src.style.left) - bx + 'px', top: parseFloat(src.style.top) - by + 'px' });
      [...page.firstElementChild.children].forEach((sec, k) => {
        const r = rects[k];
        if (r.bottom < by - 24 || r.top > by + bh + 24) {
          sec.style.contentVisibility = 'hidden';
          sec.style.containIntrinsicSize = `${r.width}px ${r.height}px`;
        }
      });
      const edge = document.createElement('i');
      edge.className = 'blk__edge';
      el.append(page, edge);
      parent.append(el);
      return { el, edge, bx, by, bw, bh };
    });
  }

  Transit.start({
    mode: 'dom',

    // Cut the frozen old page: the ghost keeps only the blocks.
    prepare(ctx) {
      const { width, height } = ctx.ghost.getBoundingClientRect();
      const page = ctx.ghost.firstElementChild;
      oldBlocks = cut(ctx.ghost, page, page, width, height);
      page.remove();
    },

    // The real new page is in the outlet: hide it and cut a copy of it into a second layer above the ghost.
    swapped(ctx) {
      const { width, height } = ctx.ghost.getBoundingClientRect();
      const r = ctx.outlet.getBoundingClientRect();
      const page = ctx.outlet.cloneNode(true);
      page.removeAttribute('data-outlet');
      Object.assign(page.style, { position: 'absolute', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', margin: '0', boxSizing: 'border-box' });
      layer = document.createElement('div');
      layer.className = 'stapel-layer';
      layer.setAttribute('aria-hidden', 'true');
      layer.inert = true;
      document.body.append(layer);
      newBlocks = cut(layer, page, ctx.outlet, width, height);
      ctx.outlet.style.opacity = '0'; // not visibility: the engine has focused the new h1
    },

    animate(ctx) {
      const css = getComputedStyle(root);
      const TOTAL = parseFloat(css.getPropertyValue('--stapel-total'));
      const fall = css.getPropertyValue('--ease-fall').trim();
      const { width: W, height: H } = ctx.ghost.getBoundingClientRect();
      const down = ctx.dir === 'forward';
      const g = down ? [0, 1] : [-1, 0]; // gravity; the sideways axis is the other one
      const p = down ? [1, 0] : [0, 1];
      const ext = down ? H : W;
      const finger = down ? ctx.origin.x : ctx.origin.y;
      const { rests, tier, top } = stack(down);
      const kids = rests.map((_, j) => rests.flatMap((r, i) => (r.includes(j) ? [i] : [])));
      const land = tier.map((t) => LAND + t * TIERS_NEW / Math.max(top, 1));
      const anims = [];

      // same page pair, same pieces: the plan is seeded from the slugs
      let seed = [...ctx.from + ctx.to].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261);
      const rnd = () => {
        seed = (seed + 0x6D2B79F5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };

      // points are [ms, distance along gravity, sideways, degrees]
      const play = (el, pts, easing) => {
        const keyframes = pts.map(([t, s, l, r]) => ({
          offset: Math.min(1, t / TOTAL),
          transform: `translate(${g[0] * s + p[0] * l}px,${g[1] * s + p[1] * l}px) rotate(${r}deg)`,
        }));
        const a = el.animate(keyframes, { duration: TOTAL, fill: 'both', easing });
        a.playbackRate = ctx.rate;
        anims.push(a);
      };
      const fade = (el, stops) => {
        const a = el.animate(stops.map(([t, opacity]) => ({ offset: t / TOTAL, opacity })), { duration: TOTAL, fill: 'both' });
        a.playbackRate = ctx.rate;
        anims.push(a);
      };

      // collapse: the old blocks rattle, then fall tier by tier, shoved away from the finger
      oldBlocks.forEach((b, i) => {
        const sg = i % 2 ? 1 : -1;
        const R = RELEASE + tier[i] * TIERS_OLD / Math.max(top, 1);
        const d = (down ? H - b.by : b.bx + b.bw) + PAD;
        const T = FALL_OLD * Math.sqrt(d / ext);
        const away = (down ? b.bx + b.bw / 2 : b.by + b.bh / 2) < finger ? -1 : 1;
        const shove = away * (40 + 70 * rnd());
        const spin = away * (70 + 100 * rnd()) * Math.min(1.3, Math.sqrt(6 / AREA[i]));
        const kick = (rnd() < 0.5 ? -1 : 1) * 30;
        const k = 1 / (GLANCE + 1.5 * (1 - GLANCE)); // after the glancing hit it spins 1.5 times faster
        const pts = [[0, 0, 0, 0], [25, 0, 2 * sg, 0.5 * sg], [55, 0, -2 * sg, -0.5 * sg], [85, 0, 1.5 * sg, 0.4 * sg], [115, 0, -sg, -0.3 * sg], [R, 0, 0, 0]];
        for (let n = 1; n <= 8; n++) {
          const u = n / 8;
          pts.push([R + T * u, d * u * u, shove * u + (u > GLANCE ? kick * Math.min(1, (u - GLANCE) * 8) : 0),
            spin * k * (u <= GLANCE ? u : GLANCE + 1.5 * (u - GLANCE))]);
        }
        pts.push([TOTAL, ...pts[pts.length - 1].slice(1)]);
        play(b.el, pts);
        fade(b.edge, [[0, 0], [100, 1], [TOTAL, 1]]);
      });

      // build: new blocks drop in bottom-first, land on settled blocks, hop and rock by their mass
      newBlocks.forEach((b, i) => {
        b.el.style.transformOrigin = down ? '50% 100%' : '0 50%';
        const L = land[i];
        const d = (down ? b.by + b.bh : W - b.bx) + PAD;
        const T = FALL_NEW * Math.sqrt(d / ext);
        const lat = down ? b.bx + b.bw / 2 : b.by + b.bh / 2;
        const l0 = (finger - lat) * 0.18; // dropped from the finger, so it starts off-axis and leaning
        const a0 = (finger >= lat ? 1 : -1) * (8 + 5 * rnd());
        const pts = [[0, -d, l0, a0], [L - T, -d, l0, a0]];
        for (let n = 1; n <= 6; n++) {
          const u = n / 6;
          pts.push([L - T + T * u, -d * (1 - u * u), l0 * (1 - u), a0 * (1 - u)]);
        }
        const hop = 36 / AREA[i];
        const rock = (rnd() < 0.5 ? -1 : 1) * (6 / Math.sqrt(AREA[i])) * (W < 600 ? 0.5 : 1);
        const end = Math.min(TOTAL, Math.max(L + 240, ...kids[i].map((c) => land[c] + 80)));
        for (let t = L + 20; t < end; t += 20) {
          const a = t - L;
          const swing = a < 60 ? Math.sin(Math.PI * a / 120) : 0.55 ** ((a - 60) / 60) * Math.cos(Math.PI * (a - 60) / 60);
          // each block landing on this one makes it dip 3 px for 80 ms
          const thud = kids[i].reduce((sum, c) => sum + (t >= land[c] && t <= land[c] + 80 ? 3 * Math.sin(Math.PI * (t - land[c]) / 80) : 0), 0);
          pts.push([t, thud - (a < 80 ? hop * 4 * (a / 80) * (1 - a / 80) : 0), 0, a < 240 ? rock * swing : 0]);
        }
        pts.push([end, 0, 0, 0], [TOTAL, 0, 0, 0]);
        play(b.el, pts);
        fade(b.edge, [[0, 1], [L + 60, 1], [L + 240, 0], [TOTAL, 0]]);
      });

      // the floor opens at 100 ms, closes again before the first landing
      const door = (el, deg) => {
        const f = (t, r, easing) => ({ offset: t / TOTAL, transform: `rotate(${r}deg)`, easing });
        const a = el.animate([f(0, 0), f(100, 0, fall), f(220, deg), f(520, deg, fall), f(680, 0), f(TOTAL, 0)], { duration: TOTAL, fill: 'both' });
        a.playbackRate = ctx.rate;
        anims.push(a);
      };
      if (down) {
        door(floor.querySelector('.flap--l'), 88);
        door(floor.querySelector('.flap--r'), -88);
      } else {
        door(floor.querySelector('.rail'), 88);
      }

      return Promise.all(anims.map((a) => a.finished));
    },

    // Back to the real page: show the outlet, then drop the layer. Final block transforms are identity, so nothing jumps.
    cleanup(ctx) {
      ctx.outlet.removeAttribute('style');
      layer?.remove();
      layer = null;
      floor.querySelectorAll('i').forEach((e) => e.getAnimations().forEach((a) => a.cancel()));
    },
  });
})();
