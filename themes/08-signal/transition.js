// Relock: the old page loses horizontal hold, tears into scanline bands that slide apart, collapse to
// hairlines and decay like phosphor, while the new picture fills in line by line and snaps back into hold.
// Timing is one 1000 ms timeline; band order and offsets come from a seeded generator, so every run is identical.
(function () {
  const BANDS = 24;
  const BANDS_NARROW = 16; // below 600 px wide
  const PITCH = 8; // px, raster pitch of the fill mask; must match transition.css
  const TOTAL = 1000;
  const SLIP_END = 150; // end of the anticipation, where the main tear begins
  const SLIDE_MS = 170;
  const COLLAPSE_MS = 115;
  const FLASH_MS = 110;
  const FILL_AT = 480; // the new picture starts to fill
  const HOLD = 'cubic-bezier(0.5, 0, 0.2, 1)';
  const DECAY = 'cubic-bezier(0.12, 0.7, 0.25, 1)';

  const lcg = (seed) => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const at = (ms) => ms / TOTAL;

  let rig = [];
  let bands = [];

  Transit.start({
    mode: 'dom',

    // Cut the frozen old page into bands and set up the dark tube and the two gratings.
    prepare(ctx) {
      const ghost = ctx.ghost;
      const src = ghost.firstElementChild;
      const vh = ghost.clientHeight;
      const n = innerWidth < 600 ? BANDS_NARROW : BANDS;

      // Measured once: the top-level blocks of the page, so each clone can drop the ones outside its band.
      const blocks = [...src.firstElementChild.children].map((el) => {
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        const chrome = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
        return { top: r.top, bottom: r.bottom, h: r.height - chrome };
      });

      bands = [];
      for (let i = 0; i < n; i++) {
        const wrap = document.createElement('div');
        wrap.className = 'rig-band';
        // 1 px overlap so antialiased clip edges never leave a seam of tube between untorn bands
        wrap.style.clipPath = `inset(${(i / n) * 100}% 0 calc(${((n - i - 1) / n) * 100}% - 1px) 0)`;
        wrap.style.transformOrigin = `50% ${((i + 0.5) / n) * 100}%`;

        const clone = src.cloneNode(true);
        const y0 = (i / n) * vh - 2;
        const y1 = ((i + 1) / n) * vh + 2;
        blocks.forEach((b, k) => {
          if (b.bottom >= y0 && b.top <= y1) return;
          const el = clone.firstElementChild.children[k];
          el.style.contentVisibility = 'hidden';
          el.style.containIntrinsicBlockSize = `${b.h}px`;
        });
        wrap.append(clone);
        for (const c of ['rig-p7', 'rig-flash']) {
          const glow = document.createElement('i');
          glow.className = c;
          wrap.append(glow);
        }
        bands.push(wrap);
      }
      ghost.append(...bands);
      src.remove();

      const tube = document.createElement('div');
      tube.className = 'rig-tube';
      const a = document.createElement('div');
      a.className = 'rig-grating a';
      const b = document.createElement('div');
      b.className = 'rig-grating b';
      document.body.append(tube, a, b);
      rig = [tube, a, b];
    },

    animate(ctx) {
      const back = ctx.dir === 'back';
      const n = bands.length;
      const done = [];
      const play = (el, keyframes, options) => {
        const anim = el.animate(keyframes, { duration: TOTAL, fill: 'both', ...options });
        anim.playbackRate = ctx.rate;
        done.push(anim.finished);
      };

      // The band under the pointer is the pivot: it moves least and collapses first.
      const i0 = Math.min(n - 1, Math.max(0, Math.floor((ctx.origin.y / ctx.ghost.clientHeight) * n)));

      // Delays: a beat envelope (non-monotone, so it never reads as blinds). Back: two interlaced fields.
      const rd = lcg(0x5eed);
      const delay = new Array(n);
      if (back) {
        for (let i = 0; i < n; i++) delay[i] = i % 2 ? rd() * 100 : 120 + rd() * 120;
      } else {
        const score = [...Array(n).keys()].map((i) => {
          const k = i - i0;
          return i === i0 ? -1 : Math.abs(Math.sin(0.9 * k) + Math.sin(1.45 * k)) + 0.05 * Math.abs(k) + 0.6 * rd();
        });
        [...score.keys()]
          .sort((p, q) => score[p] - score[q])
          .forEach((band, rank) => (delay[band] = 240 * (rank / (n - 1)) ** 1.6));
      }

      const rm = lcg(0x1a5e);
      bands.forEach((wrap, i) => {
        // standing wave across the bands, nodes at the pivot; mirrored on the way back
        const wave = Math.sign(Math.sin((2 * Math.PI * 1.5 * (i - i0)) / n)) || 1;
        const a = (i === i0 ? 8 : 8 + rm() * 34) * (back ? -wave : wave);
        const d = delay[i];
        const c0 = SLIP_END + d + SLIDE_MS; // collapse starts
        const c1 = c0 + COLLAPSE_MS;
        const rest = TOTAL - c1;
        const tf = (m, s) => `translateX(${(a * m).toFixed(2)}vw) scaleY(${s})`;

        play(wrap, [
          { offset: 0, transform: tf(0, 1), opacity: 1, easing: HOLD },
          { offset: at(SLIP_END), transform: tf(0.1, 1), easing: 'linear' },
          { offset: at(SLIP_END + d), transform: tf(0.1, 1), easing: HOLD },
          { offset: at(c0), transform: tf(1, 1), easing: HOLD },
          { offset: at(c1), transform: tf(1.05, 0.05), opacity: 1, easing: DECAY },
          { offset: at(c1 + 0.3 * rest), transform: tf(1.12, 0.05), opacity: 0.5, easing: DECAY },
          { offset: at(c1 + 0.65 * rest), transform: tf(1.22, 0.05), opacity: 0.15, easing: DECAY },
          { offset: 1, transform: tf(1.3, 0.05), opacity: 0 },
        ]);
        play(wrap.querySelector('.rig-p7'), [{ opacity: 0, offset: 0 }, { opacity: 0, offset: at(c0) }, { opacity: 1, offset: at(c1) }], { easing: HOLD });
        play(wrap.querySelector('.rig-flash'), [
          { opacity: 0, offset: 0 },
          { opacity: 0, offset: at(c0) },
          { opacity: 0.8, offset: at(c0 + FLASH_MS * 0.35) },
          { opacity: 0, offset: at(c0 + FLASH_MS) },
        ]);
      });

      // The tube stays dark until the new picture has locked, then fades.
      play(rig[0], [{ opacity: 1, offset: 0 }, { opacity: 1, offset: 0.7 }, { opacity: 0, offset: 1 }], { easing: 'linear' });

      // Two gratings make the moire fringes; back is rotated 4 degrees so the fringes run the other way.
      const tilt = back ? 'rotate(4deg) ' : '';
      const fade = (peak) => [
        { opacity: 0, offset: 0 },
        { opacity: peak, offset: 0.15 },
        { opacity: peak, offset: 0.5 },
        { opacity: 0, offset: 0.85 },
        { opacity: 0, offset: 1 },
      ];
      const moire = (el, to) => {
        const kf = fade(0.14);
        kf[0].transform = `${tilt}translateX(0)`;
        kf[4].transform = `${tilt}translateX(${to}%)`;
        play(el, kf, { easing: 'linear' });
      };
      moire(rig[1], -9);
      moire(rig[2], 3);

      // The new picture: dim first, then fills line by line through a raster mask and rings back into hold.
      const out = ctx.outlet;
      play(out, [{ opacity: 0, offset: 0 }, { opacity: 0, offset: at(FILL_AT - 20) }, { opacity: 0.15, offset: at(FILL_AT), easing: HOLD }, { opacity: 1, offset: 1 }], { easing: 'linear' });
      play(out, { '--lw': ['1px', `${PITCH}px`] }, { delay: FILL_AT, duration: TOTAL - FILL_AT, easing: HOLD });
      const ring = [5, -2.6, 1.3, -0.5, 0].map((v, k) => ({
        transform: `translateX(${back ? -v : v}vw)`,
        offset: [0, 0.3, 0.55, 0.8, 1][k],
        easing: DECAY,
      }));
      play(out, ring, { delay: FILL_AT, duration: TOTAL - FILL_AT });

      return Promise.all(done);
    },

    cleanup(ctx) {
      ctx.outlet.getAnimations().forEach((a) => a.cancel());
      rig.forEach((el) => el.remove());
      rig = [];
      bands = [];
    },
  });
})();
