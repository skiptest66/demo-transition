// Concourse: the old page is cut into split-flap modules. From the click, each module drops its top flap,
// then its bottom flap, and the wave crosses the board. Back converges on the stored origin, bottom flap first.
(function () {
  const LEAD = 110; // anticipation before the first flap moves, ms
  const SPREAD = 400; // time the wave needs to cross the board
  const JITTER = 40; // per-cell offset so the wave edge is ragged
  const DROP = 230; // one flap falling
  const GAP = 200; // delay between a cell's two flaps
  const TOTAL = LEAD + SPREAD + JITTER + GAP + DROP;
  let cells = [];
  let seams;

  Transit.start({
    mode: 'dom',

    prepare(ctx) {
      const css = getComputedStyle(document.documentElement);
      const cols = parseInt(css.getPropertyValue('--cols'), 10) || 10;
      const rows = parseInt(css.getPropertyValue('--rows'), 10) || 6;
      const ghost = ctx.ghost;
      const page = ghost.firstElementChild;
      const box = page.getBoundingClientRect();
      const top = Math.round(document.querySelector('.masthead').getBoundingClientRect().bottom);
      const cw = Math.ceil(ghost.clientWidth / cols);
      const ch = Math.ceil((ghost.clientHeight - top) / rows / 2) * 2; // even, so a cell splits into two whole halves
      const half = ch / 2;
      const at = (v, size, n) => Math.min(n - 1, Math.max(0, Math.floor(v / size)));
      const oc = at(ctx.origin.x, cw, cols);
      const or = at(ctx.origin.y - top, ch, rows);
      const farC = Math.max(oc, cols - 1 - oc) || 1;
      const farR = Math.max(or, rows - 1 - or) || 1;

      page.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
      // Big block boxes only: an emptied inline-block would change its baseline and shift its line.
      const rects = [...page.querySelectorAll('*')].map((el) => {
        const rc = el.getBoundingClientRect();
        return rc.height > 40 && !getComputedStyle(el).display.startsWith('inline') ? rc : null;
      });
      cells = [];
      const frag = document.createDocumentFragment();
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          let d = (0.7 * Math.abs(c - oc)) / farC + (0.3 * Math.abs(r - or)) / farR;
          if (ctx.dir === 'back') d = 1 - d;
          const x = c * cw;
          const y = top + r * ch;
          const [upper, lower] = [0, 1].map((low) => {
            const leaf = document.createElement('div');
            leaf.className = low ? 'fl-leaf fl-bottom' : 'fl-leaf fl-top';
            // widths and heights overlap by 1 px so no hairline cracks show between leaves
            leaf.style.cssText = `left:${x}px;top:${y + low * half}px;width:${cw + 1}px;height:${half + low}px`;
            leaf.inert = true;
            const copy = page.cloneNode(true);
            copy.style.left = `${box.left - x}px`;
            copy.style.top = `${box.top - y - low * half}px`;
            // Skip layout of every big block that lies outside this leaf's window; it is pinned to its measured size, so nothing shifts.
            const win = { l: x, r: x + cw + 1, t: y + low * half, b: y + (low + 1) * half + low };
            const skipped = new Set();
            copy.querySelectorAll('*').forEach((el, i) => {
              const rc = rects[i];
              if (skipped.has(el.parentElement)) skipped.add(el);
              else if (rc && (rc.right < win.l || rc.left > win.r || rc.bottom < win.t || rc.top > win.b)) {
                skipped.add(el);
                el.style.contentVisibility = 'hidden';
                el.style.width = `${rc.width}px`;
                el.style.height = `${rc.height}px`;
              }
            });
            const shade = document.createElement('i');
            shade.className = 'fl-shade';
            leaf.append(copy, shade);
            frag.append(leaf);
            return leaf;
          });
          cells.push({ upper, lower, delay: LEAD + d * SPREAD + (((7 * r + 13 * c) % 5) / 4) * JITTER });
        }
      }

      seams = document.createElement('div');
      seams.className = 'fl-seams';
      seams.style.cssText = `top:${top}px;width:${cols * cw}px;height:${rows * ch}px;--fl-cw:${cw}px;--fl-ch:${ch}px`;
      page.remove();
      ghost.append(frag, seams);
    },

    animate(ctx) {
      const easing = getComputedStyle(document.documentElement).getPropertyValue('--ease-fall').trim();
      const pose = (deg) => `perspective(700px) rotateX(${deg}deg)`;
      // Each leaf has its own vanishing point; the last frame hides it, so it needs no cleanup.
      const fall = (leaf, deg, delay) => {
        const timing = { delay, duration: DROP, easing, fill: 'both' };
        return [
          leaf.animate([{ transform: pose(0), visibility: 'visible' }, { transform: pose(deg), visibility: 'hidden' }], timing),
          leaf.lastChild.animate({ opacity: [0, 0.55] }, timing),
        ];
      };
      const back = ctx.dir === 'back';
      const runs = cells.flatMap(({ upper, lower, delay }) =>
        back ? [...fall(lower, 90, delay), ...fall(upper, -90, delay + GAP)] : [...fall(upper, -90, delay), ...fall(lower, 90, delay + GAP)],
      );
      runs.push(seams.animate([{ opacity: 0 }, { opacity: 1, offset: LEAD / TOTAL }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: TOTAL, fill: 'both' }));
      return Promise.all(runs.map((a) => a.finished));
    },
  });
})();
