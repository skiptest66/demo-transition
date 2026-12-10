// Glyph: the old title line is distributed to the case. Letters both titles share are lifted as
// sorts and slide to their new seats; the page columns fall into a tray; the rest is set anew.
// Needs a first-child .band with .ch[data-c] letters in every page (see BRIEF.md, Reuse).
(function () {
  const SET = 'cubic-bezier(.6,.02,.2,1)'; // travels and seats with a tap
  const DROP = 'cubic-bezier(.5,0,1,.6)'; // gravity
  const root = document.documentElement;
  let rig = []; // every element added to the ghost
  let cols = [];
  let tiles = [];
  let tray = null;
  let kept = null; // new letters that arrive on a tile
  let box = null; // old letter rects, cut positions, ghost size

  const centre = (r) => r.left + r.width / 2;
  const textRect = (el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return range.getBoundingClientRect();
  };

  // Order-preserving pairs [i, j] of equal letters.
  function lcs(a, b) {
    const t = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = 0; i < a.length; i++) {
      for (let j = 0; j < b.length; j++) {
        t[i + 1][j + 1] = a[i] === b[j] ? t[i][j] + 1 : Math.max(t[i][j + 1], t[i + 1][j]);
      }
    }
    const pairs = [];
    for (let i = a.length, j = b.length; i && j;) {
      if (a[i - 1] === b[j - 1]) pairs.unshift([--i, --j]);
      else if (t[i - 1][j] >= t[i][j - 1]) i--;
      else j--;
    }
    return pairs;
  }

  Transit.start({
    mode: 'dom',

    // Cut the frozen old page into one column per old letter; add the tray (forward only).
    prepare(ctx) {
      const ghost = ctx.ghost;
      const inner = ghost.firstElementChild;
      const letters = [...ctx.outlet.querySelectorAll('.ch')];
      const rects = letters.map((el) => textRect(el));
      const cells = letters.map((el) => el.getBoundingClientRect());
      const w = ghost.clientWidth;
      const h = ghost.clientHeight;
      const top = document.querySelector('.masthead').getBoundingClientRect().bottom;
      const at = inner.getBoundingClientRect();
      const cuts = cells.slice(1).map((r, i) => (centre(cells[i]) + centre(r)) / 2);
      const edges = [0, ...cuts, w];
      box = { letters: letters.map((el) => el.dataset.c), rects, top, h, cuts };

      cols = edges.slice(0, -1).map((x0, i) => {
        const col = document.createElement('div');
        col.className = 'glyph-col';
        col.style.cssText = `left:${x0}px;top:${top}px;width:${edges[i + 1] - x0}px;height:${h - top}px`;
        const clone = inner.cloneNode(true);
        clone.removeAttribute('id');
        clone.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
        clone.classList.add('glyph-clone');
        clone.style.left = `${at.left - x0}px`;
        clone.style.top = `${at.top - top}px`;
        col.append(clone);
        return col;
      });
      // rank 0 falls first: nearest to the origin going forward, farthest from it coming back
      const mid = (i) => (edges[i] + edges[i + 1]) / 2;
      const byDistance = cols.map((_, i) => i).sort((a, b) => Math.abs(mid(a) - ctx.origin.x) - Math.abs(mid(b) - ctx.origin.x));
      if (ctx.dir === 'back') byDistance.reverse();
      byDistance.forEach((i, rank) => { cols[i].rank = rank; });

      inner.style.display = 'none';
      ghost.append(...cols);
      rig = [...cols];

      tray = null;
      if (ctx.dir !== 'back') {
        tray = document.createElement('div');
        tray.className = 'glyph-tray';
        tray.append(...cuts.map((x) => {
          const d = document.createElement('i');
          d.style.left = `${x - 1}px`;
          return d;
        }));
        ghost.append(tray);
        rig.push(tray);
      }
    },

    // Match old letters to new ones and lift the shared ones out as tiles.
    swapped(ctx) {
      const next = [...ctx.outlet.querySelectorAll('.ch')];
      const pairs = lcs(box.letters, next.map((el) => el.dataset.c));
      // the old title band scrolled out of view: nothing to lift, every letter is set anew
      const visible = box.rects.length && box.rects[0].bottom > box.top && box.rects[0].top < box.h;
      const css = getComputedStyle(root);
      const paper = css.getPropertyValue('--glyph-paper').trim();
      const metal = css.getPropertyValue('--glyph-metal').trim();
      const oldFont = getComputedStyle(ctx.outlet.querySelector('.ch') ?? root);
      tiles = [];
      if (visible) {
        pairs.forEach(([i, j]) => {
          const a = box.rects[i];
          const b = textRect(next[j]);
          const tile = document.createElement('div');
          tile.className = 'glyph-tile';
          tile.textContent = box.letters[i];
          tile.style.cssText = `left:${a.left - 6}px;top:${a.top - 4}px;width:${a.width + 12}px;height:${a.height + 8}px;` +
            `font-family:${oldFont.fontFamily};font-size:${oldFont.fontSize};font-weight:${oldFont.fontWeight}`;
          tile.target = next[j];
          tile.dx = b.left - a.left;
          tile.dy = b.top - a.top;
          tile.paper = paper;
          tile.metal = metal;
          tiles.push(tile);
        });
        ctx.ghost.append(...tiles);
        rig.push(...tiles);
      }
      kept = new Set(tiles.map((t) => t.target));
    },

    animate(ctx) {
      const back = ctx.dir === 'back';
      const sign = back ? -1 : 1;
      const done = [];
      // one animation: set playbackRate before the engine's per-frame sync, collect .finished
      const run = (el, frames, opts) => {
        const a = el.animate(frames, { fill: 'both', ...opts });
        a.playbackRate = ctx.rate;
        done.push(a.finished);
      };

      // columns: pressed (back) or lifted (forward) 6 px, then they leave
      const away = (box.h - box.top + 80) * sign;
      const press = back ? 6 : -6;
      cols.forEach((col, i) => {
        const tilt = (i % 2 ? -1 : 1) * (1.2 + (i % 3) * 0.6) * sign;
        run(col, [{ transform: 'none' }, { transform: `translateY(${press}px)` }], { duration: 150, easing: 'ease-out', fill: 'forwards' });
        run(col, [{ transform: `translateY(${press}px)` }, { transform: `translateY(${away}px) rotate(${tilt}deg)` }], { delay: 150 + 16 * col.rank, duration: 400, easing: DROP });
      });

      // tiles: picked up (150), slide to the new seat (550), seated and melted (750 to 1000)
      tiles.forEach((t) => {
        const lifted = `translate(0, -10px)`;
        const slid = `translate(${t.dx}px, ${t.dy - 10}px)`;
        const seated = `translate(${t.dx}px, ${t.dy}px)`;
        run(t, [{ transform: 'none', backgroundColor: t.paper }, { transform: lifted, backgroundColor: t.metal }], { duration: 150, easing: 'ease-out', fill: 'forwards' });
        run(t, [{ transform: lifted }, { transform: slid }], { delay: 150, duration: 550, easing: SET });
        run(t, [
          { transform: slid, backgroundColor: t.metal, opacity: 1 },
          { transform: seated, backgroundColor: t.paper, opacity: 1, offset: 0.7 },
          { transform: seated, backgroundColor: t.paper, opacity: 0 },
        ], { delay: 750, duration: 250, easing: 'ease-in-out' });
        // the real letter stays hidden until its tile has landed
        run(t.target, [{ opacity: 0 }, { opacity: 0 }], { duration: 700, fill: 'backwards' });
      });

      // the missing letters are set into the stick, 30 ms apart, from 450 ms
      [...ctx.outlet.querySelectorAll('.ch')].filter((el) => !kept.has(el)).forEach((el, k) => {
        const enter = `translateY(${120 * sign * -1}%)`;
        run(el, [
          { transform: enter, opacity: 0 },
          { transform: `translateY(${3 * sign * -1}%)`, opacity: 1, offset: 0.7 },
          { transform: 'none', opacity: 1 },
        ], { delay: 450 + 30 * k, duration: 280, easing: SET, fill: 'backwards' });
      });

      // blocks under the band settle in, 40 ms apart, from 300 ms
      [...ctx.outlet.children].slice(1, 7).forEach((el, k) => {
        run(el, [{ transform: `translateY(${12 * sign}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: 300 + 40 * k, duration: 420, easing: SET, fill: 'backwards' });
      });

      if (tray) {
        run(tray, [
          { transform: 'translateY(100%)' },
          { transform: 'translateY(44%)', offset: 0.15 },
          { transform: 'translateY(0)', offset: 0.45 },
          { transform: 'translateY(0)', offset: 0.9 },
          { transform: 'translateY(100%)' },
        ], { duration: 1000, easing: 'ease-in-out' });
      }

      return Promise.all(done);
    },

    cleanup() {
      rig.forEach((el) => el.remove());
      rig = cols = tiles = [];
      tray = box = kept = null;
    },
  });
})();
