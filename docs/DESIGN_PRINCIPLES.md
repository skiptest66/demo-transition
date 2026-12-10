# Design principles

Every theme here must be recognisable from one cropped screenshot taken halfway through its transition. This page says what that takes. Back to [AGENTS.md](../AGENTS.md).

## 1. The transition is a verb of the world

- **One sentence.** Describe the transition in the world's own language, not in CSS terms. For example: "the aperture closes on the old plate, the lens turns, and it opens on the new one". If the sentence needs the words *fade*, *slide* or *zoom*, start again.
- **Mechanism with a cause.** Every moving part should have a reason the world would accept: a hinge, a gear, gravity, wet ink, a signal.
- **Foreshadowing.** The page's decoration hints at the transition before it happens. A theme that tiles its pages draws the tile grid into the layout. A theme that folds its pages shows crease marks while they lie flat.
- **The poster frame.** The 50% frame of the transition is the theme's poster: `preview.png` in the gallery. Design that frame on purpose.

## 2. The owner's taste

- **No generic "modern minimal" UI.** No neutral cards on white, no default system look. Every theme carries a strong personal brand.
- **Decoration means something.** A compass appears because the page is about direction. Every ornament should earn its place in the world's logic.
- **Brief first, depth on demand.** Pages lead with a short brief. Longer material sits behind progressive disclosure. Each theme has at least one of these:
  - a hover peek;
  - `<details>`;
  - a modal or drawer;
  - a link to the long-form page.
- **Richly animated, never noisy.** Ambient motion is slow and has a meaning: a tide, a pendulum, a breathing light. It never competes with the transition.

## 3. Four pages, four layouts

A transition must be judged against different content. Every theme has these four page kinds, with slugs and names chosen by the theme:

1. **Landing:** a hero statement in the world's voice.
2. **Collection:** a grid or catalogue of 6 or more items.
3. **Long-form:** an article or field note with headings, a pull quote and a figure made in CSS or SVG.
4. **Form or table:** a contact or booking form, or a data table (a timetable, a specification sheet).

The content follows these rules:

- **Fictional.** Brand, people and places are invented for the world. No real brands, logos, trademarks or living people.
- **Written properly.** The copy reads like a real site of that world, in English. No lorem ipsum, no "Feature 1".
- **One `h1` per page,** with a sensible heading order below it.

## 4. Motion craft

- **Duration:** the whole transition takes 500–1200 ms at rate 1. Use one signature easing curve per theme, plus at most one secondary curve.
- **Three beats:**
  - anticipation, about 15%: the old page reacts;
  - the main move, about 60%;
  - settle, about 25%: the new page lands, and small parts arrive late.
- **Direction:** `back` is a deliberate variant, not a copy of `forward`. Mirror it, reverse it, or tell the inverse story.
- **Origin:** if the axis has a centre, use `ctx.origin`. A transition that starts where the reader's finger was feels caused by them.
- **Persistence:** decide what does not move, usually the masthead or nav. The eye anchors on it while the page changes.
- **Interruptions:** the engine queues navigation. Keep motion short enough that a queued second navigation never feels like lag.

## 5. Performance

- **What to animate:** `transform`, `opacity`, `clip-path` and `mask-*`. Never layout properties (`width`, `top`, `margin` and the like).
- **No full-viewport filters.** Avoid animating `filter` or `backdrop-filter` across the whole viewport. A small SVG filter on one element is fine if the frames look smooth.
- **Piece count:** at most about 200 animated elements. Grids stay at or below about 12 × 8 cells on desktop and about 6 × 8 on a 390 px phone.
- **`will-change`:** set it only while `html[data-transit]` is present, never permanently.
- **Size:** each theme is about 80 KB or less, excluding fonts. No raster images from the web; decoration is CSS, inline SVG or generated.

## 6. Accessibility

These are not negotiable:

- **Contrast:** body text meets WCAG AA, 4.5:1 against its background. Large display type may go to 3:1.
- **Reduced motion:** `prefers-reduced-motion: reduce` stops every ambient loop in `theme.css`. The engine already swaps pages instantly.
- **Flashing:** no more than 3 flashes per second, and no large saturated-red flashes (WCAG 2.3.1). This matters for signal, glitch and light themes.
- **Focus:** focus styles are visible and themed, never removed.
- **Decoration:** decorative SVG gets `aria-hidden="true"`. Meaningful figures get a text alternative.
- **Forms:** fields have real `<label>`s.

## 7. Type and colour

- **Fonts:** at most 2 Google Fonts families, a display face with character and a readable text face. Always add `&display=swap` and a fallback stack.
- **Palette:** 3–6 named colours with roles: paper, ink, accent, signal and so on. Define them as custom properties at the top of `theme.css`.
- **The world's palette.** Pick the colours that world actually has: the pigment, the patina, the phosphor. Do not reach for the current web trend.

## 8. Forbidden

None of these may be the transition, or the main ingredient of it:

- a plain crossfade, slide, scale or zoom, or a page-curl;
- the "Not this" item in your theme's seed ([THEMES.md](THEMES.md)).

None of these may appear anywhere in a theme:

- purple-to-blue "AI" gradients, glassmorphism cards, neon-on-black by default;
- Inter, Roboto or system-ui as the only typeface;
- emoji as icons;
- stock-photo placeholders;
- `setTimeout` or `setInterval` choreography (see [ENGINE.md](ENGINE.md#slow-motion)).
