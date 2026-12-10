// Gel-git: a drop of dye lands where you pointed and blooms into four noisy rings, then a comb
// drags them sideways into feathers. Back runs the film in reverse with the comb mirrored.
// Every keyframe has the same point count and commands, so clip-path: path() morphs between them.
(function () {
  const T = 1100;
  const KF = 20;
  const PTS = 240;
  const SMAX = 0.3;
  const START = [0, 0.1, 0.2, 0.27]; // ring k begins to open at this progress; all are out by 85%
  const CYCLES = [3, 7, 13];
  const DRIFT = [2.5, -3.5, 5];

  const sm3 = (x) => x * x * (3 - 2 * x);
  const sm5 = (x) => x * x * x * (x * (6 * x - 15) + 10);
  const clamp = (x) => Math.min(1, Math.max(0, x));

  // Deterministic hash in [-1, 1], so every run draws the same dye.
  function hash(i, seed) {
    let h = Math.imul(i + 1, 374761393) ^ Math.imul(seed + 1, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 2147483647.5 - 1;
  }

  // Periodic 1-D value noise: u in [0, 1), `cycles` lattice cells around the loop.
  function vnoise(u, cycles, phase, seed) {
    const p = u * cycles + phase;
    const i = Math.floor(p);
    const f = sm3(p - i);
    const at = (k) => hash(((k % cycles) + cycles) % cycles, seed);
    return at(i) * (1 - f) + at(i + 1) * f;
  }

  // Four closed boundaries (flat [x, y, ...] lists) at film progress s.
  function boundaries(s, g) {
    const radii = START.map((d, k) => {
      const x = clamp((s - d) / (0.85 - d));
      const R = g.rmax * sm5(x);
      const amp = 0.06 * (1 - x * x * x); // rings are true circles once they leave the screen
      return Array.from({ length: g.n }, (_, i) => {
        const u = i / g.n;
        let sum = 0;
        for (let c = 0; c < 3; c++) sum += vnoise(u, CYCLES[c], DRIFT[c] * s, k * 31 + c);
        return R * (1 + amp * sum);
      });
    });
    // inside-out clamp so the bands can never cross
    for (let k = 2; k >= 0; k--) {
      for (let i = 0; i < g.n; i++) radii[k][i] = Math.max(radii[k][i], radii[k + 1][i] + Math.min(2, radii[k + 1][i]));
    }
    const S = g.smax * Math.sin(Math.PI * sm3(clamp((s - 0.15) / 0.7))) * g.sign;
    const shear = (y) => {
      let sum = 0;
      for (let j = g.j0; j <= g.j1; j++) {
        const d = (y - g.oy - j * g.pitch) / (0.2 * g.pitch);
        sum += ((j & 1) ? -1 : 1) * Math.exp(-d * d);
      }
      return S * sum;
    };
    return radii.map((rs) => {
      const pts = [];
      for (let i = 0; i < g.n; i++) {
        const a = (i / g.n) * 2 * Math.PI;
        const y = g.oy + rs[i] * Math.sin(a);
        pts.push(g.ox + rs[i] * Math.cos(a) + shear(y), y);
      }
      return pts;
    });
  }

  // One closed loop as path() commands; `rev` walks it backwards to cut a hole (nonzero fill).
  function loop(pts, rev) {
    const n = pts.length / 2;
    let d = '';
    for (let m = 0; m < n; m++) {
      const i = rev ? n - 1 - m : m;
      d += (m ? 'L' : 'M') + pts[2 * i].toFixed(1) + ' ' + pts[2 * i + 1].toFixed(1);
    }
    return d + 'Z';
  }

  let layers = [];

  Transit.start({
    mode: 'dom',

    // Build the film: 4 clip-path tracks (ghost + 3 dye bands), KF keyframes each.
    prepare(ctx) {
      const root = document.documentElement;
      const W = root.clientWidth;
      const H = root.clientHeight;
      const phone = W < 640;
      const { x: ox, y: oy } = ctx.origin;
      const back = ctx.dir === 'back';
      const pitch = Math.min(170, Math.max(90, H / 6));
      const far = Math.max(Math.hypot(ox, oy), Math.hypot(W - ox, oy), Math.hypot(ox, H - oy), Math.hypot(W - ox, H - oy));
      const g = {
        ox, oy, pitch,
        n: phone ? PTS / 2 : PTS,
        rmax: 1.1 * far,
        smax: (phone ? 0.45 : SMAX) * W,
        sign: back ? -1 : 1,
        j0: -Math.ceil(oy / pitch) - 1,
        j1: Math.ceil((H - oy) / pitch) + 1,
      };
      const rect = `M0 0L${W} 0L${W} ${H}L0 ${H}Z`;
      const kf = phone ? 14 : KF;
      const tracks = [[], [], [], []];
      for (let i = 0; i < kf; i++) {
        const t = i / (kf - 1);
        const b = boundaries(back ? 1 - t : t, g);
        // forward: old page outside B1; back: old page inside B4
        tracks[0].push(back ? loop(b[3]) : rect + loop(b[0], true));
        for (let k = 0; k < 3; k++) tracks[k + 1].push(loop(b[k]) + loop(b[k + 1], true));
      }
      layers = [1, 2, 3].map((k) => {
        const el = document.createElement('div');
        el.className = 'ink ink-' + k;
        el.setAttribute('aria-hidden', 'true');
        el.inert = true;
        document.body.append(el);
        return el;
      });
      layers.unshift(ctx.ghost);
      layers.forEach((el, k) => {
        el.style.clipPath = `path('${tracks[k][0]}')`;
        el.film = tracks[k];
      });
    },

    // The film plays on the ghost and the three bands; the new page's blocks rise as it is uncovered.
    animate(ctx) {
      const back = ctx.dir === 'back';
      const anims = layers.map((el) => el.animate(
        el.film.map((d) => ({ clipPath: `path('${d}')` })),
        { duration: T, easing: 'linear', fill: 'both' },
      ));
      [...ctx.outlet.firstElementChild.children].slice(0, 12).forEach((el, i) => {
        anims.push(el.animate(
          [{ opacity: 0.35, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
          { duration: 380, delay: (back ? 0.15 : 0.35) * T + i * 30, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' },
        ));
      });
      anims.forEach((a) => { a.playbackRate = ctx.rate; });
      return Promise.all(anims.map((a) => a.finished));
    },

    cleanup(ctx) {
      layers.slice(1).forEach((el) => el.remove());
      layers = [];
      ctx.outlet.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    },
  });
})();
