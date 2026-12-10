// Fold: the page closes like a pocket map. Hinged leaves pleat toward the spine, the bundle turns
// flat into a packet and tucks left. Back draws the earlier sheet out of its packet and opens it.
// One WAAPI timeline per node, all built paused in prepare/swapped and played in animate.
(function () {
  const T = 1000;                        // total ms
  const STAGGER = 20;                    // ms between neighbouring leaves
  const PRE = 6, OPEN = 84;              // anticipation and fully pleated angles (deg)
  const EASE = 'cubic-bezier(.55,.06,.24,1)';
  const WAVE = 'cubic-bezier(.4,.1,.5,1)'; // gentler than EASE so the 50% frame still shows a wide zigzag
  const SETTLE = 'cubic-bezier(.3,1.35,.5,1)';
  const root = document.documentElement;
  let rig = null;
  let anims = [];

  const div = (cls, parent) => {
    const el = document.createElement('div');
    el.className = cls;
    parent.append(el);
    return el;
  };
  // Paused until animate(): fill both keeps the first frame seamless.
  const track = (el, frames, opts) => {
    const a = el.animate(frames, { duration: T, fill: 'both', ...opts });
    a.pause();
    anims.push(a);
  };
  // Leaf i hinges on leaf i-1: +t for leaf 1, then -2t, +2t ... so the leaves zigzag.
  const rel = (i, t) => `rotateY(${i === 1 ? t : i % 2 ? 2 * t : -2 * t}deg)`;
  const pose = (x, r) => `translateX(${x}px) rotateY(${r}deg)`;

  function build(ctx) {
    const back = ctx.dir === 'back';
    // Forward folds the frozen old page; back folds the new page, which sits under the ghost.
    const src = back ? ctx.outlet : ctx.ghost.firstElementChild;
    const r = src.getBoundingClientRect();
    const mast = parseFloat(getComputedStyle(root).getPropertyValue('--mast-h'));
    const W = root.clientWidth;
    const n = W < 640 ? 4 : 6;
    const pw = Math.ceil(W / n);

    rig = div('fold-rig', document.body);
    rig.inert = true;
    rig.setAttribute('aria-hidden', 'true');
    rig.style.cssText = `width:${W}px;height:${innerHeight - mast}px;--pw:${pw}px`;

    let hinge = rig;
    for (let i = 0; i < n; i++) {
      const fp = div('fold-fp', hinge);
      const face = div('fold-face', fp);
      const clone = src.cloneNode(true);
      clone.removeAttribute('data-outlet');
      clone.removeAttribute('id');
      clone.classList.add('fold-clone');
      Object.assign(clone.style, { position: 'absolute', margin: '0', width: r.width + 'px', left: r.left - i * pw + 'px', top: r.top - mast + 'px' });
      face.append(clone);
      const shade = div('fold-shade', face);
      div('fold-verso', fp);

      // Odd leaves face away from the light and go dark, even leaves stay light.
      const k = i % 2 ? 1 : 0.35;
      track(shade, back
        ? [{ opacity: 0.5 * k, offset: 0 }, { opacity: 0.5 * k, offset: 0.4 }, { opacity: 0.25 * k, offset: 0.92 }, { opacity: 0, offset: 1 }]
        : [{ opacity: 0, offset: 0 }, { opacity: 0.25 * k, offset: 0.15 }, { opacity: 0.5 * k, offset: 0.6 }, { opacity: 0.5 * k, offset: 1 }]);

      if (i) {
        if (back) { // opens from the spine outward
          const go = (400 + (i - 1) * STAGGER) / T;
          track(fp, [
            { transform: rel(i, OPEN), offset: 0 },
            { transform: rel(i, OPEN), offset: go, easing: EASE },
            { transform: rel(i, PRE), offset: 0.92, easing: SETTLE },
            { transform: rel(i, 0), offset: 1 },
          ]);
        } else { // closes from the free end inward
          const go = (150 + (n - 1 - i) * STAGGER) / T;
          track(fp, [
            { transform: rel(i, 0), offset: 0, easing: 'ease-out' },
            { transform: rel(i, PRE), offset: 0.15, easing: 'linear' },
            { transform: rel(i, PRE), offset: go, easing: WAVE },
            { transform: rel(i, OPEN), offset: 0.6 },
            { transform: rel(i, OPEN), offset: 1 },
          ]);
        }
      }
      if (i === n - 1) { // the nearest leaf of the packet shows the kraft cover
        const cover = div('fold-cover', face);
        track(cover, back
          ? [{ opacity: 1, offset: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 0, offset: 0.4 }, { opacity: 0, offset: 1 }]
          : [{ opacity: 0, offset: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1, offset: 0.85 }, { opacity: 1, offset: 1 }]);
      }
      hinge = fp;
    }

    // The bundle is a rigid body: turn it about the spine edge, then tuck it away left (back: reverse).
    const tuck = -1.3 * pw;
    track(rig.firstElementChild, back
      ? [
        { transform: pose(tuck, -90), offset: 0, easing: EASE },
        { transform: pose(0, -90), offset: 0.15, easing: EASE },
        { transform: pose(0, 0), offset: 0.4 },
        { transform: pose(0, 0), offset: 1 },
      ]
      : [
        { transform: pose(0, 0), offset: 0 },
        { transform: pose(0, 0), offset: 0.6, easing: EASE },
        { transform: pose(0, -90), offset: 0.85, easing: 'ease-in' },
        { transform: pose(tuck, -90), offset: 1 },
      ]);
  }

  Transit.start({
    mode: 'dom',

    prepare(ctx) {
      if (ctx.dir === 'forward') build(ctx);
    },

    swapped(ctx) {
      if (ctx.dir === 'back') return build(ctx);
      // Small parts land late: up to 8 items rise in 30 ms apart from 450 ms on.
      [...ctx.outlet.querySelectorAll('.arrive')].slice(0, 8).forEach((el, i) => {
        track(el, { opacity: [0, 1], transform: ['translateY(10px)', 'none'] }, { duration: 340, delay: 450 + 30 * i, easing: EASE });
      });
    },

    animate(ctx) {
      anims.forEach((a) => { a.playbackRate = ctx.rate; a.play(); });
      return Promise.all(anims.map((a) => a.finished));
    },

    cleanup() {
      anims.forEach((a) => a.cancel());
      anims = [];
      if (rig) rig.remove();
      rig = null;
    },
  });
})();
