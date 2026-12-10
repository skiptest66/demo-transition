// Scanner: a cyan bar sweeps the viewport and reveals the new page behind it.
// Forward runs top to bottom, back runs bottom to top. Timing lives in transition.css.
(function () {
  const root = document.documentElement;
  const bar = document.querySelector('.scan-bar');
  const edge = 'calc(100dvh - 2px)'; // bar resting at the bottom edge

  Transit.start({
    mode: 'vt',

    // Park the bar at its start edge, named so the VT captures it as its own group.
    prepare(ctx) {
      bar.style.cssText = `opacity:1;top:${ctx.dir === 'back' ? edge : '0'};view-transition-name:scanbar`;
    },

    // VT only: moving the bar to the end edge makes the scanbar group travel there.
    swapped(ctx) {
      if (ctx.vt) bar.style.top = ctx.dir === 'back' ? '0' : edge;
    },

    // No View Transitions: wipe the frozen old page away behind the moving bar.
    fallback(ctx) {
      const back = ctx.dir === 'back';
      const css = getComputedStyle(root);
      const timing = {
        duration: parseFloat(css.getPropertyValue('--t-scan')),
        easing: css.getPropertyValue('--ease-scan').trim(),
        fill: 'forwards',
      };
      const wipe = ctx.ghost.animate(
        { clipPath: ['inset(0)', back ? 'inset(0 0 100% 0)' : 'inset(100% 0 0 0)'] },
        timing,
      );
      const sweep = bar.animate(
        { transform: ['translateY(0)', `translateY(${back ? 'calc(2px - 100dvh)' : edge})`] },
        timing,
      );
      return Promise.all([wipe.finished, sweep.finished]);
    },

    cleanup() {
      bar.getAnimations().forEach((a) => a.cancel());
      bar.style.cssText = '';
    },
  });
})();
