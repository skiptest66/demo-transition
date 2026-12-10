# 00 · Scanner

The reference theme. Later themes copy its structure: how `transition.css` and `transition.js` stay separable from `theme.css`, and how a brief is written.

## Seed
Motion axis: linear sweep, top to bottom. World: blueprint and cyanotype drawing office. Not this: none (reference theme, ported from an earlier site). Here the sweep is a scanner head passing over a large-format sheet.

## Concept
Brackwater & Pyne is a fictional structural and marine drafting office. Its site is the issued drawing set for one job, the Pier 4 Ferry Terminal. Visitors are contractors, checkers and the client's engineers, who flip between sheets all day. Turning to another sheet is a scan: a cyan line runs down the viewport and the new sheet is printed behind it.

## Look
Palette (blue paper, white linework, one cyan accent, redline and brass for marks):
- `--paper: #0b2d52` paper; `--paper-3: #12457a` raised panels; `--void: #04111f` desk behind the sheet
- `--line: #e3f1ff` main linework and text; `--line-2: #a9cdf2` secondary; `--line-3: #6b9bcc` hairlines
- `--cyan: #5ee1ff` scan bar, centre lines, dimensions; `--redline: #ff5b4a` revisions, stamps; `--brass: #e7b75f` hold points, kickers

Type: Big Shoulders Stencil Display (800/700/500) for titles, sheet numbers and labels, because stencil capitals are how drawings are lettered. Instrument Sans (400/600) for reading text, because it stays clear at 17 px on the grid. Fallbacks: Arial Narrow/Impact and Segoe UI/Arial.

Motifs and what they mean:
- Grid paper (8 px minor, 40 px major) is the sheet itself.
- Sheet border with zone marks (A to F across, 1 to 4 down) is how a reviewer says "check C3".
- Dimension lines with arrowheads and a lettered break head every page.
- Rubber stamps (redline "Issued for construction", brass "Checked") thump onto the cover.
- Revision triangles mark each row of the revision schedule.
- Every `h1` carries a short static glowing rule: the scan bar in miniature, foreshadowing the sweep. A ruler hangs off the masthead.

## Pages
- `cover` (S-000), landing: title, lede, two stamps, an SVG north elevation with grid bubbles, dimensions and leaders, a sheet index list and a title block. Disclosure: `<details>` "How to read this set" with the line legend.
- `register` (S-001), collection: eight sheet cards (number, title, scale, size, revision, status chip). Disclosure: hover/focus peek with the checker's note. On touch devices (no hover) the note is always shown.
- `note` (DN-07), long-form: article with a metadata rail, three numbered sections, a pull quote and an SVG hinge detail with hatch, leaders and tide marks. Disclosure: `<details>` "Calculation basis".
- `revisions` (REV), table and form: revision schedule (stacks to labelled rows at 640 px) and a request-for-information form with labelled fields.

## Transition storyboard
650 ms, `cubic-bezier(0.65, 0.05, 0.36, 1)` for every moving part. No separate phases: the bar and the reveal share one timeline.
- 0%: bar sits on the top edge (forward) with its glow. The old page is whole.
- 0-100%: the bar travels to the bottom edge. The new page is clipped open from the top to the bar (`inset(0 0 100% 0)` to `inset(0)`). Above the bar is the new sheet, below it the old one.
- 92-100%: bar leaves the viewport; the last pixels of the old page go.
- Masthead never moves (own `view-transition-name`). Origin is unused: a sweep has no centre.
- Back: the same sweep bottom to top, bar from the bottom edge, new page clipped open from the bottom (`inset(100% 0 0 0)`), glow tail mirrored below the bar.
- 50% poster frame: a cyan line across the middle of the viewport, a new sheet above it, the old below.
- After the sweep: stamps thump in (380 ms, 500 ms delay) and inked lines draw in (1100 ms); the `h1` rule grows.

## Mechanism
`vt`, because the page is two whole images clipped. `prepare` sets the bar to `opacity:1`, its start edge and `view-transition-name: scanbar`; `swapped` moves it to the end edge, so the browser animates the `scanbar` group between the two positions. `transition.css` runs `scan-reveal` (clip-path) on `::view-transition-new(root)`, disables the old root animation and sets `mix-blend-mode: normal` (otherwise the default `plus-lighter` brightens the overlap). Duration and easing come from `--t-scan` and `--ease-scan`, shared by CSS and JS. `cleanup` resets the bar. Three animated things in total.

Fallback (no View Transitions, or `?vt=0`): the engine's ghost holds the old page. `fallback` animates the ghost's `clip-path` (`inset(0)` to `inset(100% 0 0 0)`) and the bar's `transform` with the same duration and easing, and returns `Promise.all` of both `.finished`. The ghost gets an opaque `--scan-backdrop` so it matches the VT root snapshot. It looks the same as the VT path.

## Reduced motion
Engine swaps instantly and fades the outlet in over 120 ms. The bar is `display: none`. Stamp thump, line drawing, the `h1` rule growth and hover transitions stop; everything shows in its final state.

## Reuse
Copy `transition.css` and `transition.js`. Add one element outside the swapped content, after the header:

```html
<div class="scan-bar" aria-hidden="true"></div>
```

Then set `--scan-color`, `--scan-glow` and `--scan-backdrop` (the page background colour) on `:root`. Give the persistent header the class `masthead`, or rename `.masthead` in `transition.css`; keep the header above the ghost (`z-index` over 50) if it is sticky. Nothing else depends on the look.

## Risks
- `color-mix()` and `100dvh` need a 2023+ browser; the bar still draws without the soft tail.
- The scan bar's glow is a large `box-shadow`, captured as part of its own snapshot. It is a 2 px element, so the cost is small.
- Pages taller than the viewport are revealed by viewport position, not document position; the engine scrolls to top first.
- `?rate=0.2` slows the stamp and draw-in animations too, which is intended.
