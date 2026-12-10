# Engine contract — `shared/transit.js`

One small classic script that every theme loads. It owns routing, history, focus, locking, reduced motion, slow motion and the demo HUD, so a theme only has to describe its motion. Back to [AGENTS.md](../AGENTS.md).

## Page skeleton

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Theme Name</title>
  <!-- optional: one Google Fonts <link>, at most 2 families, &display=swap -->
  <link rel="stylesheet" href="../../shared/hud.css">
  <link rel="stylesheet" href="theme.css">
  <link rel="stylesheet" href="transition.css">
</head>
<body>
  <header class="masthead">            <!-- persistent chrome: outside the outlet, never swapped -->
    <nav>
      <a href="#/home">Home</a> <a href="#/collection">Collection</a>
      <a href="#/article">Article</a> <a href="#/contact">Contact</a>
    </nav>
  </header>
  <main data-outlet></main>          <!-- the engine renders pages here -->

  <template data-page="home" data-title="Home"> … exactly one <h1> … </template>
  <template data-page="collection" data-title="Collection"> … </template>
  <template data-page="article" data-title="Field notes"> … </template>
  <template data-page="contact" data-title="Contact"> … </template>

  <script src="../registry.js"></script>
  <script src="../../shared/transit.js"></script>
  <script src="transition.js"></script>   <!-- calls Transit.start({...}) -->
</body>
</html>
```

- **Pages:** each `<template data-page>` is one page. The first one is the default route.
- **Routes:** have the form `#/slug`. Any `<a href="#/slug">` anywhere in the document is a navigation link, including links inside pages.
- **Styling:** style page content with **classes**, not with `[data-outlet] …` descendant selectors. In `dom` mode and in the fallback path, the old page is cloned into a ghost layer that is not the outlet.

## API

```js
Transit.start({
  mode: 'vt',          // 'vt' (default) | 'dom'
  prepare(ctx) {},     // optional
  swapped(ctx) {},     // optional
  animate(ctx) {},     // optional, may return a Promise
  fallback(ctx) {},    // optional, vt mode only, may return a Promise
  cleanup(ctx) {},     // optional
});

Transit.go('slug');    // programmatic navigation (pushes history)
Transit.current;       // current page slug
Transit.rate;          // current playback rate (1 = normal)
```

`Transit.start` is called once, after the document is parsed. It renders the initial page without a transition and wires up the HUD.

### `ctx`

| Field | Meaning |
|---|---|
| `from`, `to` | Page slugs. |
| `dir` | `'forward'` or `'back'`. |
| `origin` | `{ x, y }` in viewport pixels. See [Origin](#origin). |
| `outlet` | The `<main data-outlet>` element. |
| `ghost` | `dom` mode and fallback path only: a fixed layer holding a frozen clone of the old page. Otherwise `null`. |
| `vt` | `vt` mode with the API available: the `ViewTransition` object. Otherwise `null`. |
| `rate` | Playback rate in effect for this transition. |
| `reducedMotion` | Always `false` inside hooks. Hooks are not called under reduced motion. |

## The three paths

The engine checks for reduced motion first, then picks one path per navigation.

### 1. Reduced motion

Triggered by `matchMedia('(prefers-reduced-motion: reduce)')`, read live on every navigation.

- The page swaps instantly.
- `html[data-transit="reduced"]` is set, and `hud.css` fades the outlet in over 120 ms.
- No theme hook is called.

### 2. View Transitions

Used when `mode: 'vt'`, `document.startViewTransition` exists and `?vt=0` is absent.

1. Set the html attributes (see [Attributes](#attributes-and-variables)).
2. Call `prepare(ctx)`. The old state has not been captured yet.
3. Call `document.startViewTransition(update)`. The update callback swaps the page, then calls `swapped(ctx)`.
4. Wait for `vt.ready`, apply the playback rate, then wait for `animate(ctx)` (if given) and `vt.finished` together.
5. Call `cleanup(ctx)` and clear the attributes.

Themes usually style `::view-transition-old(root)`, `::view-transition-new(root)` and any named groups in `transition.css`. They can also drive the pseudo-elements from `animate` with WAAPI:

```js
document.documentElement.animate(
  [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)' }],
  { duration: 700, easing: 'cubic-bezier(.65,.05,.36,1)', fill: 'both', pseudoElement: '::view-transition-new(root)' },
);
```

A theme that sets `view-transition-name` on its persistent chrome (masthead, nav) keeps it steady while the root changes. The HUD already has `view-transition-name: transit-hud`.

### 3. Live DOM

Used when `mode: 'dom'`. Also used as the **fallback** in `vt` mode when the API is missing or `?vt=0` is set.

1. Set the html attributes.
2. Build the ghost: `<div data-transit-ghost aria-hidden="true" inert>`, a fixed full-viewport layer above the outlet. It holds a clone of the outlet's current content, placed at the outlet's on-screen position, so it looks identical to the old page. That clone is the ghost's only child (`ctx.ghost.firstElementChild`): the outlet element itself, without `data-outlet` or `id`, absolutely positioned at the outlet's viewport `left`/`top` with an explicit `width`.
3. Call `prepare(ctx)`. The ghost is available, so this is the place to cut it into pieces.
4. Swap the page, then call `swapped(ctx)`.
5. In `dom` mode, wait for `animate(ctx)`. In the `vt` fallback, wait for `fallback(ctx)`. If the hook is missing, the change is instant.
6. Remove the ghost, call `cleanup(ctx)` and clear the attributes.

The ghost sits above the outlet, so "reveal the new page" usually means animating the ghost away (clip-path, mask, pieces leaving). To animate the new page in, animate `ctx.outlet` or its children.

## Swap

Every path performs the same swap:

- Replace the outlet's children with a clone of the target template, and set `outlet.dataset.page = to`.
- Set `aria-current="page"` on every `a[href="#/to"]`, and remove it from all other links.
- Set `document.title` to `data-title — <original title>`.
- Scroll to the top instantly.
- Move focus to the new page's `h1`. The engine gives it `tabindex="-1"` and focuses it with `preventScroll`. This happens on navigation only, not on the first render.

## Navigation and history

- **Clicks:** a click on an `a[href^="#/"]` with no modifier key and the primary button is intercepted. The engine calls `history.pushState({ transit: n, ox, oy }, '', '#/slug')` and transitions forward. Clicking the current page does nothing.
- **Back and forward:** `popstate` compares the stored index `n` with the current one to set `dir`.
- **Hand-typed hash:** a hash change with no state counts as forward, and gets an index with `replaceState`.
- **Unknown slugs:** an unknown or empty hash renders the first page.
- **Non-route hashes:** hashes that do not start with `#/` (`#fn1`, `#main`) are ignored, so in-page anchors and skip links work normally.

### Origin

| How the reader navigated | `ctx.origin` |
|---|---|
| Pointer click | The pointer position. |
| Keyboard (`event.detail === 0`) or `Transit.go` | The centre of the link's rectangle, or the viewport centre. |
| Back | The origin stored with the entry being left, so the transition can retract into the point it came from. |
| Forward through history | The origin stored with the entry being entered. |
| Nothing stored | The viewport centre. |

## Locking and queueing

While a transition runs, new navigation requests are not started. The **last** request is remembered and runs as soon as the current transition ends, unless it targets the page now showing. Double clicks and fast back-presses therefore never overlap two transitions.

## Safety timeout

Each transition is raced against a deadline of `4000 / rate` ms. When it expires the engine:

- calls `vt.skipTransition()` if there is a view transition;
- removes the ghost and makes sure the swap has happened;
- runs `cleanup`;
- logs `console.error('[transit] … exceeded …')`.

A hook that throws is logged with `console.error` and handled the same way. If `vt.ready` rejects (for example because the transition was skipped), `animate` is not called. `npm run frames` fails on any console error, so a stuck or broken theme cannot pass.

## Slow motion

- **How to turn it on:** `?rate=0.2`, or the HUD's Slow-mo toggle. The toggle state is kept in `sessionStorage`, so it carries across themes; `?rate` wins over it. Allowed values are 0.05 to 1.
- **How it works:** while a transition runs, the engine sets `playbackRate = rate` on every entry of `document.getAnimations()` once per frame. It also does this right after `vt.ready`. This covers CSS animations, WAAPI and View Transition pseudo-elements. Ambient animations that are running during a transition slow down with it, and keep that rate until the next transition at a different rate.
- **What this demands of themes:** a theme must sequence with `animation-delay` or `await animation.finished`. A `setTimeout` would run at full speed while everything else slows down, and `check.mjs` rejects it in `transition.js`.

## Attributes and variables

These are set on `<html>` while a transition runs and removed afterwards:

| Name | Value |
|---|---|
| `data-transit` | `run`, or `reduced` |
| `data-dir` | `forward` or `back` |
| `data-from`, `data-to` | Page slugs |
| `--ox`, `--oy` | Origin in px, e.g. `412px` |

This one is set permanently:

| Name | Value |
|---|---|
| `data-vt` | `1` if the View Transitions path is in use, `0` otherwise |

A theme can be CSS-only: `transition.css` reads these selectors and variables, and `transition.js` is just `Transit.start({ mode: 'vt' })`.

## HUD

The engine injects `<nav class="transit-hud" aria-label="Demo controls">` at the end of `<body>`. It contains:

- **Specimens:** a link to `../../index.html`.
- **The theme number and name,** read from `window.THEMES` by folder name.
- **‹ ›:** links to the previous and next theme with status `built`.
- **Slow-mo:** a button with `aria-pressed`.

Themes skin it through these custom properties on `:root`:

| Property | Default |
|---|---|
| `--hud-bg` | `#111` |
| `--hud-fg` | `#eee` |
| `--hud-accent` | `#5ee1ff` |
| `--hud-font` | `ui-monospace, monospace` |

## Query flags

| Flag | Effect |
|---|---|
| `?rate=0.2` | Playback rate for all transitions (0.05–1). |
| `?vt=0` | Ignore the View Transitions API, so `vt`-mode themes take their fallback path. |
