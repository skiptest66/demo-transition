// Weave: the old page hangs as warp, the new page is shot through it as weft, then the warp is drawn out.
// Forward: 12 warp strips, 8 weft rows. Back: the cloth is turned a quarter, 8 warp rows, 12 weft columns.
(function () {
  const COLS = 12, PHONE_COLS = 6, ROWS = 8;
  const SQUEEZE = 0.97, LIFT = 8, PLUCK = 18;           // tension phase, px
  const EASE = 'cubic-bezier(0.5, 0, 0.2, 1)';          // the treadle: slow lift, quick drop
  const EASE_TENSION = 'cubic-bezier(0.2, 0.7, 0.2, 1)';
  // ms: whole run, tension, weft stagger, weft pass, draw-out start, draw-out stagger, draw-out length
  const FWD = { total: 1030, tension: 140, step: 36, pass: 300, draw: 700, drawStep: 8, drawDur: 240 };
  const BACK = { total: 1070, tension: 140, step: 24, pass: 300, draw: 712, drawStep: 16, drawDur: 240 };

  let g = null; // geometry and pieces of the run in progress

  // One clone of `src` per piece, each inside a clipping wrapper at place(i) = [x, y, w, h].
  // Blocks that start below the visible band are skipped (content-visibility) so 20 clones stay cheap.
  function cut(src, n, place, cls) {
    const r = src.getBoundingClientRect();
    const skip = [...src.querySelectorAll('.blk')].map((b, k) => [k, b.getBoundingClientRect()]).filter(([, br]) => br.top > g.vh);
    return Array.from({ length: n }, (_, i) => {
      const [x, y, w, h] = place(i);
      const wrap = document.createElement('div');
      wrap.className = cls;
      wrap.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
      const clone = src.cloneNode(true);
      clone.removeAttribute('data-outlet');
      clone.removeAttribute('id');
      clone.inert = true;
      clone.setAttribute('aria-hidden', 'true');
      clone.style.cssText = `position:absolute;left:${r.left}px;top:${r.top}px;width:${r.width}px;min-height:${g.H}px;margin:${-y}px 0 0 ${-x}px`;
      const blocks = clone.querySelectorAll('.blk');
      skip.forEach(([k, br]) => {
        blocks[k].style.cssText += `;content-visibility:hidden;contain-intrinsic-size:${br.width}px ${br.height}px`;
      });
      wrap.appendChild(clone);
      g.ghost.appendChild(wrap);
      return { wrap, clone };
    });
  }

  Transit.start({
    mode: 'dom',

    // Cut the frozen old page into warp pieces and hide the original.
    prepare(ctx) {
      const ghost = ctx.ghost;
      const inner = ghost.firstElementChild;
      const mast = document.querySelector('.masthead').getBoundingClientRect().bottom;
      const W = ghost.clientWidth, vh = ghost.clientHeight, H = vh - mast;
      const cols = matchMedia('(max-width: 640px)').matches ? PHONE_COLS : COLS;
      const cw = Math.ceil(W / cols), rh = Math.ceil(H / ROWS); // whole pixels: no seams between pieces
      ghost.style.setProperty('--cw', cw + 'px');
      ghost.style.setProperty('--rh', rh + 'px');
      g = { ghost, mast, W, vh, H, cols, cw, rh, back: ctx.dir === 'back' };
      const cell = ctx.dir === 'back' ? (j) => [0, mast + j * rh, W, rh] : (i) => [i * cw, mast, cw, H];
      g.warp = cut(inner, ctx.dir === 'back' ? ROWS : cols, cell, 'wv-warp');
      inner.style.display = 'none';
    },

    // Cut the new page into weft pieces, masked into over and under cells, and lay the thread lines on top.
    swapped(ctx) {
      const { back, mast, W, H, cols, cw, rh } = g;
      g.weft = back
        ? cut(ctx.outlet, cols, (i) => [i * cw, mast, cw, H], 'wv-weft wv-col')
        : cut(ctx.outlet, ROWS, (j) => [0, mast + j * rh, W, rh], 'wv-weft wv-row');
      g.weft.forEach(({ wrap }, k) => {
        // forward: weft is over where column + row is even; back flips the parity
        const shift = back ? (k % 2 ? '0px' : 'var(--rh)') : k % 2 ? 'var(--cw)' : '0px';
        wrap.style.setProperty('--shift', shift);
      });
      const shade = document.createElement('div');
      shade.className = 'wv-shade';
      shade.style.top = mast + 'px';
      g.ghost.appendChild(shade);
      g.shade = shade;
    },

    animate(ctx) {
      const { back, mast, W, H, cols, cw, rh } = g;
      const T = back ? BACK : FWD;
      const done = [];
      const play = (node, frames, delay, duration, easing = EASE) => {
        const a = node.animate(frames, { delay, duration, easing, fill: 'both' });
        a.playbackRate = ctx.rate;
        done.push(a.finished);
      };

      // Warp: tension, hold, then drawn out (forward up/down, back left/right), the plucked thread first.
      const n = g.warp.length;
      const pluck = back
        ? Math.min(n - 1, Math.max(0, Math.floor((ctx.origin.y - mast) / rh)))
        : Math.min(n - 1, Math.max(0, Math.floor(ctx.origin.x / cw)));
      const [axis, squeeze] = back ? ['X', 'scaleY'] : ['Y', 'scaleX'];
      g.warp.forEach(({ wrap }, k) => {
        const sign = k % 2 ? 1 : -1;
        // back draws out bottom to top after the plucked row
        const rank = back ? (k === pluck ? 0 : 1 + (n - 1 - k) - (k < pluck ? 1 : 0)) : Math.abs(k - pluck);
        const held = `translate${axis}(${sign * (k === pluck ? PLUCK : LIFT)}px) ${squeeze}(${SQUEEZE})`;
        const out = `translate${axis}(${sign * 105}%) ${squeeze}(${SQUEEZE})`;
        const start = (T.draw + T.drawStep * rank) / T.total;
        play(wrap, [
          { offset: 0, transform: `translate${axis}(0px) ${squeeze}(1)`, easing: EASE_TENSION },
          { offset: T.tension / T.total, transform: held, easing: 'linear' },
          { offset: start, transform: held, easing: EASE },
          { offset: start + T.drawDur / T.total, transform: out },
          { offset: 1, transform: out },
        ], 0, T.total, 'linear');
      });

      // Weft: shot through the warp one piece at a time, alternating sides.
      const startLow = ctx.origin.x < W / 2;
      g.weft.forEach(({ clone }, k) => {
        const rank = back ? cols - 1 - k : k;
        const low = back ? k % 2 === 0 : (k % 2 === 0) === startLow; // from the left / from the top
        const from = (low ? -1 : 1) * (back ? H : W);
        const move = back ? 'translateY' : 'translateX';
        play(clone, [{ transform: `${move}(${from}px)` }, { transform: `${move}(0px)` }], T.tension + T.step * rank, T.pass);
      });

      play(g.shade, [
        { offset: 0, opacity: 0 },
        { offset: T.tension / T.total, opacity: 1 },
        { offset: 0.85, opacity: 1 },
        { offset: 1, opacity: 0 },
      ], 0, T.total, 'linear');

      return Promise.all(done);
    },

    cleanup() {
      g = null; // the engine removes the ghost with every piece in it
    },
  });
})();
