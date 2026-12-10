// Third Pull: the old sheet slips off register and leaves plate by plate; the new sheet is pulled in
// three passes (yellow, pink, blue) that swing in around the pin you clicked and lock into register.
// Everything runs on the animation timeline (WAAPI delays), so slow motion scales it all together.
(function () {
  const FWD = 960; // total ms, forward
  const BACK = 840;
  const PULSE = 160; // the lock: pin and masthead ring send out one copy of themselves
  const PULL = 'cubic-bezier(0.2, 0.9, 0.25, 1)';
  const SNAP = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
  const INKS = ['y', 'p', 'b'];
  // [dx in vw, dy in vh, rotate deg, scale]
  const LEAVE = { y: [5, -3, 2.5, 1], p: [-6, 2, -3, 1], b: [-4, 6, -2, 1.04] };
  const ARRIVE = { y: [-7, 5, -3.5, 1.07], p: [6, -5, 2.8, 0.94], b: [9, 4, 4.2, 1.03] };
  const ring = document.querySelector('.reg-ring .pulse');
  let old = [];
  let fresh = [];

  const tf = (dx, dy, r, s) =>
    `translate(${(dx * innerWidth) / 100}px, ${(dy * innerHeight) / 100}px) rotate(${r}deg) scale(${s})`;

  // One full copy of the page per ink. Copies are inert and carry no ids, so nothing clashes with the live page.
  function platesOf(node, gen, place) {
    return INKS.map((ink) => {
      const plate = document.createElement('div');
      const copy = node.cloneNode(true);
      plate.className = 'plate';
      plate.dataset.ink = ink;
      plate.dataset.gen = gen;
      copy.inert = true;
      copy.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
      if (place) place(copy);
      plate.append(copy);
      return plate;
    });
  }

  Transit.start({
    mode: 'dom',

    // Cut the frozen old page into three plates and hide the whole-page ghost content under them.
    prepare(ctx) {
      const src = ctx.ghost.firstElementChild;
      old = platesOf(src, 'old');
      ctx.ghost.append(...old);
      src.style.visibility = 'hidden';
      // Copies restart ambient loops at zero, so resume them where the live page was (no jump at frame 0).
      const live = [...ctx.outlet.querySelectorAll('*')];
      for (const a of ctx.outlet.getAnimations({ subtree: true })) {
        const i = live.indexOf(a.effect && a.effect.target);
        old.forEach((p) =>
          p.firstElementChild.querySelectorAll('*')[i]?.getAnimations().forEach((b) => (b.currentTime = a.currentTime)),
        );
      }
    },

    // Cut the new page into plates, placed exactly over the outlet.
    swapped(ctx) {
      const r = ctx.outlet.getBoundingClientRect();
      fresh = platesOf(ctx.outlet, 'new', (copy) => {
        copy.removeAttribute('data-outlet');
        Object.assign(copy.style, {
          position: 'absolute',
          left: r.left + 'px',
          top: r.top + 'px',
          width: r.width + 'px',
          margin: '0',
        });
      });
      ctx.ghost.append(...fresh);
    },

    animate(ctx) {
      const back = ctx.dir === 'back';
      const { x, y } = ctx.origin;
      const total = back ? BACK : FWD;
      const done = [];
      const play = (el, frames, opts) => {
        const a = el.animate(frames, { fill: 'both', easing: 'linear', ...opts });
        a.playbackRate = ctx.rate;
        done.push(a.finished);
      };

      // Every plate turns about the pin, so the pin is the one point that never misregisters.
      [...old, ...fresh].forEach((p) => (p.style.transformOrigin = `${x}px ${y}px`));

      INKS.forEach((ink, k) => {
        const [dx, dy, rot, sc] = LEAVE[ink];

        if (back) {
          // The sheet is lifted off the pins: blue, pink, yellow collapse toward the pin.
          play(old[k], [
            { offset: 0, transform: 'none', opacity: 1, easing: PULL },
            { offset: 0.3, opacity: 1 },
            { offset: 1, transform: `rotate(${-rot}deg) scale(0.9)`, opacity: 0 },
          ], { duration: 280, delay: 50 * (2 - k) });
        } else {
          // Anticipation: 8px along its own vector, then it leaves. Yellow, pink, blue, 40ms apart.
          const lead = 135 + 40 * k;
          const span = 260 + 40 * k;
          const end = lead + span;
          const len = Math.hypot((dx * innerWidth) / 100, (dy * innerHeight) / 100);
          const slip = `translate(${(8 * dx * innerWidth) / 100 / len}px, ${(8 * dy * innerHeight) / 100 / len}px) rotate(${Math.sign(rot) * 0.4}deg)`;
          play(old[k], [
            { offset: 0, transform: 'none', opacity: 1, easing: PULL },
            { offset: 135 / end, transform: slip },
            { offset: lead / end, transform: slip, easing: PULL },
            { offset: (lead + 0.3 * span) / end, opacity: 1 },
            { offset: 1, transform: tf(dx, dy, rot, sc), opacity: 0 },
          ], { duration: end });
        }

        // New plates converge, text plate (blue) last, park 1.5px off, then click home.
        const [ax, ay, ar, az] = ARRIVE[ink];
        play(fresh[k], [
          { offset: 0, transform: back ? tf(-ax, ay, -ar, 0.92) : tf(ax, ay, ar, az), easing: PULL },
          { offset: 0, opacity: 0 },
          { offset: 0.3, opacity: 1 },
          { offset: 0.86, transform: 'translate(1.5px, 1px)', easing: SNAP },
          { offset: 1, transform: 'none', opacity: 1 },
        ], back ? { duration: 460, delay: 220 + 50 * (2 - k) } : { duration: 520, delay: 250 + 60 * k });
      });

      // The pin: lands first, holds, pulses once at the lock.
      const pin = document.createElement('div');
      pin.className = 'pin';
      pin.style.left = x - 14 + 'px';
      pin.style.top = y - 14 + 'px';
      ctx.ghost.append(pin);
      play(pin, [
        { offset: 0, transform: 'scale(0.4)', opacity: 0, easing: PULL },
        { offset: 135 / total, transform: 'scale(1)', opacity: 1 },
        { offset: (total - PULSE) / total, transform: 'scale(1)', opacity: 1 },
        { offset: 1, transform: 'scale(2.2)', opacity: 0 },
      ], { duration: total });

      play(ring, [
        { transform: 'scale(1)', opacity: 1 },
        { transform: 'scale(2.2)', opacity: 0 },
      ], { duration: PULSE, delay: total - PULSE, fill: 'forwards' });

      return Promise.all(done);
    },

    // The engine removes the ghost, and the plates and pin with it.
    cleanup() {
      ring.getAnimations().forEach((a) => a.cancel());
      old = [];
      fresh = [];
    },
  });
})();
