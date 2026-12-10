# 04 · Gel-Git

## Seed
Motion axis: organic, noise-driven boundaries with no straight edges. World: ink and water (sumi-e, marbling/ebru, dye baths). Not this: a soft blurred circle. Here the boundary is the edge of dye floating on a size bath, and it is never a circle: noise writhes it, then a marbling comb drags it into feathers.

## Concept
Tarn & Tine is a fictional marbling atelier on Pellam Wharf. It sells hand-marbled endpaper and sumi ink, and teaches Saturday bath workshops. Visitors are bookbinders, calligraphers, interior designers and students booking a bath. "Gel-git" is the Turkish marbling term for the come-and-go comb stroke. To turn a page, a drop of dye lands where you pointed, blooms into three rings of colour, and a comb is drawn through the bath, dragging the rings into feathers until the new sheet floats up.

## Look
Palette (washi paper, sumi black, three bath dyes):
- `--paper: #efe7d6` page and ghost backdrop; `--paper-2: #e2d6bb` panels, table stripes
- `--sumi: #16130f` text, hairlines, `h1`; `--indigo: #23306b` dark sections, ring 1 (paper text on it is about 10:1)
- `--safflower: #a82a5e` safflower crimson: links, stamps, ring 2 (5.4:1 on paper); `--ochre: #d39a2c` ring 3, decoration only, never text on paper

Type: Shippori Mincho (600/800) for display, because a mincho's tapered strokes and pooled stroke-ends are the brush-and-block lettering of sumi-e scrolls and ink-shop labels. Hanken Grotesk (400/600) for body, clear at 17 px. Fallbacks: "Yu Mincho", "Hiragino Mincho ProN", Georgia and "Segoe UI", Arial. Google Fonts serves unicode-range slices, so only the Latin slice is fetched for English copy; only the weights used are requested, with `display=swap`.

Motifs and what they mean:
- Concentric noisy rings: the dye drop. They are drawn in every hero and card, so the transition's rings are already familiar.
- Tine marks: a row of 7 short vertical ticks with alternating arrows (the comb). They head every section.
- Combed swatches: each paper is a different real pattern (Gel-git, Stone, Nonpareil, Bulbul, Wave, Tiger's eye), made from CSS gradients (the hero disc is an inline SVG whose rings are ragged and combed by two `feTurbulence` / `feDisplacementMap` filters).
- A hanko-style safflower seal with the monogram "T&T". Its rings drift slowly (90 s loop, like a bath settling).
- A deckled bottom edge on the masthead, as a hand-written `clip-path` polygon: torn paper, not a ruler line.
- Link hover: a small ring blooms from the centre of the nav link or button (CSS only, 400 ms; CSS cannot read the pointer).

## Pages
- `atelier`, landing. `h1` "Paper that remembers water." A combed ebru disc as the hero figure, two buttons (`#/papers`, `#/book`), a strip "Next open bath: Thursday 14:00, 3 seats". Disclosure: `<details>` "What is size?" (carrageenan bath, how it holds the dye).
- `papers`, collection. Eight cards: swatch, pattern name, sheet size, price, stock. Disclosure: hover/focus peek over the swatch listing pigments and bath density. On touch (no hover) the peek is always shown.
- `notes`, long-form. "Why the third drop always wins." Metadata rail, three numbered sections, a pull quote, and an SVG figure: rings before and after one comb stroke, with tines, arrows and a scale. Disclosure: `<details>` "Recipe for a 20 L bath".
- `book`, table and form. A workshop timetable (day, bath, level, seats; it stacks to labelled rows at 640 px), then a booking form with real labels (name, email, workshop `select`, seats, note). Disclosure: `<details>` "Dye safety and cancellations".

## Transition storyboard
1100 ms in total, sampled with `smootherstep` (6x^5-15x^4+10x^3) inside the generator. WAAPI easing is `linear` across the keyframes. Settle arrivals use `cubic-bezier(.2,.7,.2,1)`. Let `t` be timeline progress. Four boundaries B1 (outer) to B4 (inner) are closed curves around `ctx.origin`.
- Radius of Bk is `Rmax * smootherstep(clamp((t - dk) / (0.85 - dk)))`, with `dk = 0, .10, .20, .27` for k = 1..4. (The first draft had `.05, .10, .15`, which gives bands only about 45 px thick at 50%; these offsets give the 120 px bands of the poster frame.) `Rmax` is 1.1 times the farthest-corner distance from the origin. Rings therefore start staggered and all leave the screen by 85%.
- Boundary noise: each Bk is 240 points by angle. `r(a) = R * (1 + 0.06 * (n1 + n2 + n3))`, a 1-D periodic value noise at 3, 7 and 13 cycles whose phases drift with `t`. The 0.06 amplitude is scaled by `1 - x^3` (x is the ring's own progress), so every ring is a true circle when it leaves the screen. After that, clamp inside-out so `r_k >= r_(k+1) + min(2 px, r_(k+1))`. The bands can never cross.
- Comb: a horizontal shear `x += s(y, t)`. Tines sit at `y_j = oy + j * pitch`, `pitch = clamp(H/6, 90, 170)`. `s = S(t) * sum_j (-1)^j * exp(-((y - y_j) / (0.2 * pitch))^2)`. Alternating tine direction gives the gel-git herringbone. `S(t) = Smax * sin(pi * smoothstep((t - .15) / .7))`, `Smax = 0.3 * W` (`0.45 * W` under 640 px). Every row moves rigidly, so bands stay nested.
- 0-15% (0-165 ms), the drop: B1, B2 and B3 are tiny rings (about 38, 15 and 3 px) at the origin with a faint tremor. The old page is whole and still. The comb is absent.
- 15-70%, bloom and comb: rings spread, the noise writhes, the comb bump rises. The new page is already live in the core and its children begin to rise from 35% (+12 px, opacity .35 to 1, 380 ms each, 30 ms stagger, 12 at most; the blocks are the direct children of the page `article`). Persistent chrome: masthead only.
- 70-85%: the comb relaxes to 0 as the bands leave the viewport. The last of the old page goes with B1.
- 85-100%, settle: ink layers and ghost are removed, the last children land.
- Origin: the rings' centre, and tine 0 passes through `oy`, so a feather always runs through the reader's click.
- Back, "git": the film runs from s = 1 - t (rings contract into the stored origin) and the comb is mirrored (`x` flips, tongues point left). Roles swap: the leaving page is the core inside B4, the arriving page lies outside B1. The old page is pulled back into the point it came from. The arriving page's blocks rise from 15% instead of 35%, because the new page is already exposed outside B1.
- 50% poster frame (1440x900, click at centre): paper old page in the four corners and a sliver at the screen edges. From the centre outwards, an indigo ring (radius about 620 px), a safflower ring and an ochre ring, each about 120 px thick. A cut-out of the new page sits in the core, about 310 px radius. All three outlines are ragged with noise and combed into 7 horizontal feathers whose tips alternate right and left by up to 430 px, like a herringbone. The masthead stays crisp on top.

## Mechanism
`dom`, because the boundaries are arbitrary paths, which `vt` image clipping cannot interpolate per layer without extra named groups. In `prepare` (ghost available) the generator builds 20 keyframes (14 under 640 px, with 120 points per boundary instead of 240). It creates 3 `div.ink` layers (fixed, `inset: 0`, `aria-hidden`, `inert`, appended to `body`, z-index above the ghost and below the masthead).
- Each region is "outer minus inner", written as one `path()`: outer boundary clockwise, inner reversed (nonzero fill gives the hole), all `L` commands so the keyframes interpolate. Forward: ghost = viewport rectangle minus B1; ink1 = B1 minus B2; ink2 = B2 minus B3; ink3 = B3 minus B4. The new page is live in the outlet and shows inside B4.
- Back: ghost = B4 alone (no hole), the three bands as before, and the outlet shows outside B1.
- `animate` runs `clip-path` WAAPI on 4 elements (ghost + 3 ink layers), duration 1100 ms, `fill: 'both'`. It also runs `opacity` and `transform` on at most 12 children of the page article in `ctx.outlet`. Return `Promise.all` of every `.finished`. Total animated elements: at most 16.
- Ink layer fill: `repeating-radial-gradient(circle at var(--ox) var(--oy), ...)`, a vein of the lighter tone every 14 px: onion rings, as in ebru. `will-change: clip-path` only under `html[data-transit]`. Layers are removed in `cleanup`, which also cancels the animations on the outlet.
- Fallback: there is no View Transitions path, so `?vt=0` is identical (the engine's live-DOM route is the main route). No separate fallback hook is needed.

## Reduced motion
The engine swaps instantly and fades the outlet in over 120 ms. No ink layers are created. The seal's ring drift, the hover bloom and the tine-mark nudge stop, and everything shows in its final state.

## Reuse
Copy `transition.css` and `transition.js`. No extra markup: the layers are made and removed by script. Set on `:root`: `--paper` (ghost backdrop), `--ink-1/2/3` and `--vein-1/2/3` (dye and vein colours: `#23306b/#3d4fa0`, `#a82a5e/#d9578a`, `#d39a2c/#f0c766`). Give the persistent header the class `masthead` with `position: relative; z-index: 60`. The constants `T = 1100`, `KF = 20`, `PTS = 240` and `SMAX = 0.3` sit at the top of the script.

## Risks
- `clip-path: path()` interpolation needs identical command lists. The generator always emits the same structure, and was designed for current Chrome, Edge, Firefox and Safari. Check it in at least two engines.
- Clip-path animation runs on the main thread. About 480 vertices on 4 layers is acceptable on desktop, and the phone profile halves points and keyframes.
- A 50 ms keyframe step linearly interpolates the polygon vertices, so tongues could look slightly angular in slow motion. The 240-point density and 20 keyframes keep facets under 1 px on rings.
- `--ox` and `--oy` come from the engine. If the origin is a corner, `Rmax` grows, and the clamp keeps coverage complete at 85%.
- At 1100 ms, a queued second navigation waits. The drop and bloom are quick enough that it does not feel stuck.
