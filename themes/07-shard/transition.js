// Shard: the page is a leaded window. Every pane slips along its came, wheels away on a clockwise gyre,
// and the next page's panes wheel in on the same current and are seated one by one.
// Pieces are rigid (translate + rotate only), pre-eased in JS and played linear. Timing is baked into
// keyframe offsets and animation delays: there are no timers. Back runs the gyre counterclockwise.
(function () {
  const ROUNDEL = { x: 0.5, y: 0.48, r: 0.27, rPhone: 0.35 }; // centre (fraction of viewport) and radius (fraction of short side)
  const QUARRY = 1.5;                                         // quarry edge length relative to the roundel radius
  const OLD = { delay: 40, spread: 380, flight: 400 };       // ms: old panes release at delay + clock * spread
  const NEW = { delay: 150, spread: 330, flight: 520 };      // ms: new panes set off at delay + clock * spread
  const TOTAL = 1000;
  const EASE = 'cubic-bezier(0.55, 0.05, 0.25, 1)';
  const STEPS = 10;
  const IDENT = 'translate(0px,0px) rotate(0deg)';
  const TAU = Math.PI * 2;
  const LEAN = (28 * Math.PI) / 180;
  const ARC = Math.PI / 32; // arc segment, shared by roundel petals and the bites they leave in the quarries

  const root = document.documentElement;
  const fine = document.querySelector('.came-fine');
  const bold = document.querySelector('.came-bold');
  const emblem = document.querySelector('.emblem');
  let turn = 0; // emblem rotation committed so far, in degrees
  let rig = null;

  const smooth = (s) => s * s * (3 - 2 * s);
  const rad = (d) => (d * Math.PI) / 180;

  // ---------------------------------------------------------------- geometry

  function clipAxis(poly, ax, bound, above) {
    const out = [];
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length];
      const pin = above ? p[ax] >= bound : p[ax] <= bound;
      const qin = above ? q[ax] >= bound : q[ax] <= bound;
      if (pin) out.push(p);
      if (pin !== qin) {
        const t = (bound - p[ax]) / (q[ax] - p[ax]);
        out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
      }
    });
    return out;
  }

  function pointIn(poly, x, y) {
    let inside = false;
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length];
      if ((p[1] > y) !== (q[1] > y) && x < p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0])) inside = !inside;
    });
    return inside;
  }

  function areaOf(poly) {
    let a = 0, x = 0, y = 0;
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length];
      const c = p[0] * q[1] - q[0] * p[1];
      a += c;
      x += (p[0] + q[0]) * c;
      y += (p[1] + q[1]) * c;
    });
    a /= 2;
    return a ? { area: Math.abs(a), g: [x / (6 * a), y / (6 * a)] } : { area: 0, g: poly[0] };
  }

  // Quarry minus roundel disc: walk the cell, and where it dips into the disc follow the circle instead.
  function bite(poly, cx, cy, R) {
    const away = poly.map((p) => Math.hypot(p[0] - cx, p[1] - cy) >= R);
    const s = away.indexOf(true);
    if (s < 0) return null;
    const cell = poly.slice(s).concat(poly.slice(0, s));
    const out = [];
    let enter = null;
    cell.forEach((p, i) => {
      const q = cell[(i + 1) % cell.length];
      const dx = q[0] - p[0], dy = q[1] - p[1], fx = p[0] - cx, fy = p[1] - cy;
      const a = dx * dx + dy * dy, b = 2 * (dx * fx + dy * fy), c = fx * fx + fy * fy - R * R;
      const k = b * b - 4 * a * c;
      const ts = k > 0 ? [(-b - Math.sqrt(k)) / (2 * a), (-b + Math.sqrt(k)) / (2 * a)].filter((t) => t > 0 && t < 1) : [];
      if (!enter) out.push(p);
      ts.forEach((t) => {
        const x = [p[0] + dx * t, p[1] + dy * t];
        if (!enter) {
          out.push(x);
          enter = x;
          return;
        }
        // Leaving the disc: take whichever arc runs through the cell.
        const a0 = Math.atan2(enter[1] - cy, enter[0] - cx);
        let d = Math.atan2(x[1] - cy, x[0] - cx) - a0;
        d = d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d;
        const mid = a0 + d / 2;
        if (!pointIn(cell, cx + R * Math.cos(mid), cy + R * Math.sin(mid))) d += d > 0 ? -TAU : TAU;
        const n = Math.ceil(Math.abs(d) / ARC);
        for (let m = 1; m < n; m++) out.push([cx + R * Math.cos(a0 + (d * m) / n), cy + R * Math.sin(a0 + (d * m) / n)]);
        out.push(x);
        enter = null;
      });
    });
    return out;
  }

  // The whole window as a table of convex pieces: roundel disc and petals, then the quarries around them.
  // No random numbers, so it is identical on every run. Each piece also carries its centroid, its
  // clip-path polygon (grown 0.75 px so seated neighbours overlap instead of leaving seams) and its box.
  function cut(W, H) {
    const phone = W < 640;
    const R = Math.min(W, H) * (phone ? ROUNDEL.rPhone : ROUNDEL.r);
    const cx = W * ROUNDEL.x, cy = H * ROUNDEL.y;
    const s = R * QUARRY;
    const ux = s * Math.sin(LEAN), uy = s * Math.cos(LEAN);
    const amp = 0.05 * s, snap = 0.22 * s;
    const reach = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
    const N = Math.ceil((reach / ux + reach / uy) / 2) + 1;
    const near = (v, edge) => (Math.abs(v - edge) < snap ? edge : v);
    const vtx = (i, j) => [
      near(near(cx + (i - j) * ux + amp * (Math.sin(1.9 * i + 1.1 * j + 0.6) - Math.sin(0.6)), 0), W),
      near(near(cy + (i + j) * uy + amp * (Math.sin(1.3 * i - 1.7 * j + 1.1) - Math.sin(1.1)), 0), H),
    ];

    const polys = [];
    const petals = phone ? 6 : 8;
    const R0 = R * 0.42;
    const ring = (a0, a1, r, step) => {
      const n = Math.max(1, Math.ceil((a1 - a0) / step));
      return Array.from({ length: n + 1 }, (_, m) => [cx + r * Math.cos(a0 + ((a1 - a0) * m) / n), cy + r * Math.sin(a0 + ((a1 - a0) * m) / n)]);
    };
    polys.push(ring(0, TAU, R0, rad(15)).slice(0, -1));
    for (let k = 0; k < petals; k++) {
      const a0 = -Math.PI / 2 + (TAU * k) / petals, a1 = a0 + TAU / petals;
      polys.push(ring(a0, a1, R, ARC).concat(ring(a1, a0, R0, rad(15))));
    }
    for (let i = -N; i <= N; i++) {
      for (let j = -N; j <= N; j++) {
        let cell = [vtx(i, j), vtx(i + 1, j), vtx(i + 1, j + 1), vtx(i, j + 1)];
        cell = clipAxis(clipAxis(clipAxis(clipAxis(cell, 0, 0, true), 0, W, false), 1, 0, true), 1, H, false);
        if (cell.length < 3) continue;
        cell = bite(cell, cx, cy, R);
        if (cell && areaOf(cell).area > 0.02 * s * s) polys.push(cell);
      }
    }

    return polys.map((poly) => {
      const { g } = areaOf(poly);
      const grown = poly.map((p) => {
        const d = Math.hypot(p[0] - g[0], p[1] - g[1]) || 1;
        return [p[0] + ((p[0] - g[0]) / d) * 0.75, p[1] + ((p[1] - g[1]) / d) * 0.75];
      });
      const bx = Math.floor(Math.min(...grown.map((p) => p[0])));
      const by = Math.floor(Math.min(...grown.map((p) => p[1])));
      return {
        poly,
        g,
        rho: Math.max(...poly.map((p) => Math.hypot(p[0] - g[0], p[1] - g[1]))),
        bx,
        by,
        bw: Math.ceil(Math.max(...grown.map((p) => p[0]))) - bx,
        bh: Math.ceil(Math.max(...grown.map((p) => p[1]))) - by,
        clip: grown.map((p) => `${(p[0] - bx).toFixed(1)}px ${(p[1] - by).toFixed(1)}px`).join(','),
        d: 'M' + poly.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L') + 'Z',
      };
    });
  }

  // The lead lattice: the same cut, drawn as hairline cames (always) and 4 px lead (during a transition).
  function drawCame() {
    const d = cut(root.clientWidth, root.clientHeight).map((p) => p.d).join('');
    fine.innerHTML = bold.innerHTML = `<path d="${d}"/>`;
  }

  // ---------------------------------------------------------------- the gyre

  // Gives every piece its place on the gyre: angle, radius, clock (0..1 around the roundel) and sweeps.
  function plan(pcs, ctx, W, H) {
    const back = ctx.dir === 'back';
    const dir = back ? -1 : 1;
    const cx = W * ROUNDEL.x, cy = H * ROUNDEL.y;
    const ox = ctx.origin.x - cx, oy = ctx.origin.y - cy;
    // Dead centre (Transit.go, keyboard on a centred link) reads as 12 o'clock.
    const a0 = Math.hypot(ox, oy) < 0.12 * Math.min(W, H) ? -Math.PI / 2 : Math.atan2(oy, ox);
    const far = Math.max(Math.hypot(cx, cy), Math.hypot(W - cx, cy), Math.hypot(cx, H - cy), Math.hypot(W - cx, H - cy));
    const rMax = Math.max(...pcs.map((p) => Math.hypot(p.g[0] - cx, p.g[1] - cy)));
    pcs.forEach((p, k) => {
      p.r = Math.hypot(p.g[0] - cx, p.g[1] - cy);
      p.a = p.r < 1 ? a0 : Math.atan2(p.g[1] - cy, p.g[0] - cx);
      p.clock = ((((dir * (p.a - a0)) % TAU) + TAU) % TAU) / TAU;
      p.reach = far + p.rho + 8; // beyond this a piece is clear of the viewport
      const gain = rad(110 - (70 * p.r) / rMax); // inner panes sweep 110 degrees, outer ones 40
      p.exit = back ? -(Math.PI - gain) : gain; // signed sweep while leaving
      p.enter = back ? gain : -(Math.PI - gain); // signed sweep while arriving, measured back from the slot
      p.spin = (25 + 145 * (((k * 37) % 17) / 16)) * (k % 2 ? -1 : 1) * dir;
      p.under = pointIn(p.poly, ctx.origin.x, ctx.origin.y);
      p.slip = [dir * (k % 2 ? -1 : 1) * 8 * Math.sin(LEAN), dir * (k % 2 ? -1 : 1) * 8 * Math.cos(LEAN)];
      p.cx = cx;
      p.cy = cy;
    });
    return pcs;
  }

  const tf = (x, y, deg) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${deg.toFixed(2)}deg)`;
  const at = (p, ang, r) => [p.cx + r * Math.cos(ang) - p.g[0], p.cy + r * Math.sin(ang) - p.g[1]];

  // Leaving: a clockwise spiral that mostly turns and slowly widens (exponent 1.8), spinning on its own.
  function leaving(p) {
    const d = p.under ? 0 : OLD.delay + p.clock * OLD.spread;
    const D = d + OLD.flight;
    const f = [];
    if (d > 0) {
      f.push({ offset: 0, transform: IDENT });
      if (d > 60) f.push({ offset: (d - 60) / D, transform: IDENT });
    }
    for (let i = 0; i <= STEPS; i++) {
      const w = i / STEPS;
      const e = smooth(w);
      const [x, y] = at(p, p.a + p.exit * e, p.r + (p.reach - p.r) * Math.pow(e, 1.8));
      // the slip along the came is present from the release and melts into the flight
      const k = (p.under ? Math.min(1, w / 0.06) : 1) * (1 - e);
      f.push({
        offset: Math.min(1, (d + OLD.flight * w) / D),
        transform: tf(x + p.slip[0] * k, y + p.slip[1] * k, p.spin * e + (p.slip[0] > 0 ? 1.5 : -1.5) * k),
      });
    }
    return { f, D, d };
  }

  // Arriving: the opposite phase of the same gyre, spiralling inward, overshooting by 3 degrees at 90%.
  function arriving(p) {
    const d = NEW.delay + p.clock * NEW.spread;
    const D = d + NEW.flight;
    const spin = p.spin * 0.7;
    const os = -Math.sign(spin) * 3;
    const pose = (s) => {
      if (s >= 1) return IDENT;
      const u = smooth(s);
      const [x, y] = at(p, p.a + p.enter * (1 - u), p.r + (p.reach - p.r) * Math.pow(1 - u, 1.8));
      const rot = s <= 0.9 ? spin + (os - spin) * smooth(s / 0.9) : os * (1 - smooth((s - 0.9) / 0.1));
      return tf(x, y, rot);
    };
    const f = [{ offset: 0, transform: pose(0) }];
    for (let i = 0; i <= STEPS; i++) f.push({ offset: Math.min(1, (d + NEW.flight * (i / STEPS)) / D), transform: pose(i / STEPS) });
    return { f, D, d };
  }

  // ---------------------------------------------------------------- pieces

  // Rects of the page's blocks, relative to the page. Used to switch off blocks a piece can never show.
  function measure(el, ox, oy, depth) {
    const grid = /flex|grid/.test(getComputedStyle(el).display);
    return Array.from(el.children, (c) => {
      const r = c.getBoundingClientRect();
      return {
        x: r.left - ox,
        y: r.top - oy,
        w: r.width,
        h: r.height,
        // Only flex and grid items: their size can be pinned without margins collapsing differently.
        hide: grid && /^(block|flex|grid|list-item|flow-root)$/.test(getComputedStyle(c).display),
        kids: depth > 0 ? measure(c, ox, oy, depth - 1) : [],
      };
    });
  }

  function thin(el, nodes, b) {
    nodes.forEach((n, i) => {
      const c = el.children[i];
      const seen = n.x < b.x1 && n.x + n.w > b.x0 && n.y < b.y1 && n.y + n.h > b.y0;
      if (seen || !n.hide) thin(c, n.kids, b);
      else c.style.cssText += `;width:${n.w}px;height:${n.h}px;flex:none;box-sizing:border-box;content-visibility:hidden`;
    });
  }

  // One div.shard per piece, sized to the piece's box, holding its own inert clone of the page.
  function build(pcs, src, withGlint) {
    const rect = src.getBoundingClientRect();
    const tree = measure(src, rect.left, rect.top, 4);
    const tpl = src.cloneNode(true);
    tpl.removeAttribute('data-outlet');
    tpl.removeAttribute('id');
    tpl.querySelectorAll('[id],[name]').forEach((e) => {
      e.removeAttribute('id');
      e.removeAttribute('name');
    });
    const set = document.createElement('div');
    set.className = 'shard-set';
    const els = pcs.map((p) => {
      const el = document.createElement('div');
      el.className = 'shard';
      el.setAttribute('inert', '');
      el.style.cssText = `left:${p.bx}px;top:${p.by}px;width:${p.bw}px;height:${p.bh}px;transform-origin:${p.g[0] - p.bx}px ${p.g[1] - p.by}px;clip-path:polygon(${p.clip})`;
      const page = tpl.cloneNode(true);
      page.style.cssText += `;position:absolute;margin:0;width:${rect.width}px;left:${rect.left - p.bx}px;top:${rect.top - p.by}px`;
      thin(page, tree, { x0: p.bx - rect.left, x1: p.bx + p.bw - rect.left, y0: p.by - rect.top, y1: p.by + p.bh - rect.top });
      el.append(page);
      if (withGlint) el.append(Object.assign(document.createElement('i'), { className: 'glint' }));
      set.append(el);
      return el;
    });
    return { set, els };
  }

  drawCame();
  window.addEventListener('resize', drawCame);

  Transit.start({
    mode: 'dom',

    // Cut the frozen old page along the lead.
    prepare(ctx) {
      const W = root.clientWidth, H = root.clientHeight;
      const src = ctx.ghost.firstElementChild;
      rig = { pcs: plan(cut(W, H), ctx, W, H), turn };
      rig.old = build(rig.pcs, src, false);
      src.remove();
      ctx.ghost.append(rig.old.set);
    },

    // The new set waits hidden above the old one until animate starts the gyre.
    swapped(ctx) {
      rig.next = build(rig.pcs, ctx.outlet, true);
      rig.next.set.style.visibility = 'hidden';
      ctx.ghost.append(rig.next.set);
    },

    animate(ctx) {
      const done = [];
      const run = (el, frames, duration, extra) => {
        const a = el.animate(frames, { duration, easing: 'linear', fill: 'both', ...extra });
        a.playbackRate = ctx.rate;
        done.push(a.finished);
      };
      rig.pcs.forEach((p, i) => {
        const out = leaving(p);
        run(rig.old.els[i], out.f, out.D);
        const inn = arriving(p);
        run(rig.next.els[i], inn.f, inn.D);
        run(rig.next.els[i].lastElementChild, [{ transform: 'translateX(-110%)' }, { transform: 'translateX(110%)' }], NEW.flight * 0.4, {
          delay: inn.d + NEW.flight * 0.6,
          easing: EASE,
        });
      });
      run(bold, [{ opacity: 0, easing: EASE }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.85, easing: EASE }, { opacity: 0 }], TOTAL);
      rig.turn = turn + (ctx.dir === 'back' ? -90 : 90);
      run(emblem, [{ transform: `rotate(${turn}deg)` }, { transform: `rotate(${rig.turn}deg)` }], TOTAL, { easing: EASE });
      rig.next.set.style.visibility = '';
      return Promise.all(done);
    },

    // The emblem keeps its quarter turn; every rig element goes.
    cleanup() {
      [emblem, bold].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
      if (!rig) return;
      turn = rig.turn;
      emblem.style.transform = `rotate(${turn}deg)`;
      if (rig.old) rig.old.set.remove();
      if (rig.next) rig.next.set.remove();
      rig = null;
    },
  });
})();
