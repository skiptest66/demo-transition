# 01 · Helicoid

## Seed
Motion axis: radial, from the exact point the reader clicked. World: precision optics (lenses, apertures, observatories). Not this: a circle `clip-path` that simply grows. Here the click point becomes the optical axis, and the radial geometry is a stack of focusing barrels that turn against each other, not one expanding hole.

## Concept
Orrin & Vale Optical Works is a fictional workshop in Dunmore (est. 1884) that figures refractor objectives, aperture stops and eyepieces for observatories. Its site is the working catalogue: astronomers, dome engineers and university instrument officers browse objectives, read field notes and book a slot on the test bench. Turning to another page is a focus pull. The click becomes the optical axis, nine focusing barrels of the old page twist against one another and fall away from the axis outward, and the new page is brought to focus beneath them.

## Look
Palette (dome interior, blackened barrel, engraved brass, one coating colour, one flare):
- `--night: #0d1114` dome interior, page ground and ghost backdrop
- `--barrel: #1d1c19` raised panels, plates, form fields
- `--bone: #ece4d2` body text and engraved scale numerals (about 15:1 on night)
- `--brass: #c8a04a` bezels, ticks, kickers, focus ring (about 8:1)
- `--coat: #3fa7a0` anti-reflection coating: links, current page, lens tints
- `--flare: #ff8a3d` the anamorphic flare streak and one stamp; never large, never flashing

Type: Marcellus (400) for display, because it is Roman inscription capitals, the lettering engraved on lens barrels and setting circles. Spectral (400/600/italic) for reading text, because it stays sharp at 17 px on dark. Fallbacks: Trajan Pro/Georgia and Georgia/serif. Both loaded in one `<link>` with `&display=swap`.

Motifs and what they mean:
- Concentric graticule rings behind every page, centred on a different point per page: the optical axis. They foreshadow the nine barrels. Ring spacing is 110 px, close to the transition's ring width at 1440 x 900 (about 94 to 165 px).
- Setting-circle ticks: a brass ring with ticks around the page number (`.folio`) and, on the home page, a larger graduated bezel with numerals around the objective. All turn once per 180 s (ambient, stops under reduced motion).
- Iris glyph in the masthead (nine blades, static): the brand mark. The current nav link gets a small brass ring.
- Circular lens plates in the catalogue, drawn as SVG discs with a coated tint, edge ring and a single highlight arc.
- Crosshair reticle: where the reader pointed. The hero copy says "Point anywhere. The glass opens where you point."

## Pages
- `home` (Orrin & Vale): landing. h1 "We grind the glass that watches the sky." Right side: a 70vh SVG objective cross-section with graduated bezel bleeding off the edge. Lede, two links (Catalogue, Test bench), three facts (3,412 objectives figured, 1 in 40 rejected at the bench, 6 domes on 4 continents). Disclosure: `<details>` "How an objective is figured" with three steps (blank, figuring, Foucault test).
- `catalogue` (The Objective Catalogue): collection of 8 lens plates in a 4 x 2 grid (2 x 4 on a 390 px phone). Each: SVG disc scaled to aperture, name (Harrowgate 305, Kestrel 150 and so on), aperture, focal length, f-ratio, link to the field note. Disclosure: hover/focus peek over the plate over the lens disc, showing Strehl ratio, wavefront error and a bench note. On touch (no hover) the peek is always visible below the disc.
- `fieldnote` (Re-figuring the Harrowgate 305): long-form. h1, byline rail (date, dome, engineer), three h2 sections, a pull quote, and an SVG figure of a Foucault knife-edge test (converging rays, aperture stop, knife edge, shadow pattern) with a caption. Disclosure: `<details>` "Wavefront data" holding a small table.
- `bench` (Book the Test Bench): table and form. A timetable of the next 8 bench slots (date, instrument, stage, status; stacks to labelled rows at 640 px) and a booking form: name, observatory, instrument select, aperture in mm, preferred slot, notes, all with real `<label>`s. Disclosure: `<details>` "What the bench measures".

## Transition storyboard
1000 ms, rate 1. Signature curve `--ease-focus: cubic-bezier(0.7, 0, 0.2, 1)` for every ring and the flare; secondary `cubic-bezier(0.2, 0.7, 0.2, 1)` for the new page unwinding. Origin: ctx.origin is the optical axis (SVG centre, ring centre, flare line, rotation pivot, new page pivot). Masthead is persistent: it sits above the ghost (`z-index: 60`, ghost is 50) and never moves.

Forward, with `R` = distance from origin to the farthest viewport corner, ring width `w = R / 9`, ring `i` = 0 (innermost) to 8:
- 0-15% (0-150 ms) anticipation: every old-page barrel backs off 2.5 degrees (lash), inner ring one way, next ring the other. A brass reticle (crosshair plus 24 px ring) scales 0.4 to 1 at the origin.
- 15-94% main move: ring `i` starts at `150 + 40 i` ms and runs 470 ms. It rotates about the origin to `(22 + 7 i)` degrees, alternating sign by ring, scales 1 to 1.1 about the origin, and its opacity holds for 15% of its run, then falls 1 to 0 by 85%. With 6 rings (phones) the stagger is stretched so the last ring still starts at 470 ms. Inner rings clear first, so the hole grows in nine steps, with the old text twisting inside every step. The brass bezel at the outer edge of each ring (thin line plus a ticked circle) turns with its ring, fades in during the first 150 ms and fades out with it. An anamorphic flare, a 2 px `--flare` streak 60vw wide through the origin, grows `scaleX` 0 to 1 over 150-450 ms and fades out by 700 ms.
- 70-100% settle: the new page, already visible in the cleared centre, unwinds: its outlet runs from `rotate(-2.2 deg) scale(1.04)` to none about the origin (whole run, secondary curve), and the reticle fades. Only the new page remains at 1000 ms.
- 50% poster frame (500 ms), origin in the upper right third: a crosshair and fading brass ring at the hole's centre; the three inner rings are nearly gone and show the new h1 and hero sharp underneath. Rings 3 to 5 are 50 to 75% opaque and turned 5 to 25 degrees in alternating directions, so their text lines break at every ring boundary like tree rings. Rings 6 to 8 are 90 to 100% opaque, turned under 3 degrees. Brass arcs with misaligned ticks mark every boundary, and a thin orange streak crosses the origin horizontally.
- Back: the inverse story, the page retracts into the point it came from. Order reversed (outer ring starts first, `150 + 40 (8 - i)`), rotation signs flipped, rings scale 1 to 0.9 (they contract), so the old page is the last thing left, at the origin. The flare and the reticle belong to the end: the reticle scales 1.8 to 1 over 850-960 ms as a lock-on mark and is gone at 1000 ms, the flare peaks at 700 ms. Origin is the stored one, so it closes on the link the reader first clicked. The new page unwinds with the signs flipped.

## Mechanism
`dom`, because the old page must be cut into nine concentric annuli. In `prepare`, take the ghost's cloned page layer, build `n` ring wrappers (`n` = 9, or 6 when `innerWidth < 640`), and put a `cloneNode(true)` of the layer inside each `.ring-in`. Each wrapper (`.ring`) has an opaque `--night` background and a static `mask-image` annulus (the outermost ring's outer radius is `2R`): `radial-gradient(circle at var(--ox) var(--oy), transparent r0, #000 r0, #000 r1 + 1px, transparent r1 + 1.5px)`. The 1 px overlap prevents seams. Then add one SVG (viewBox in viewport px) with `n` `<g>` elements, each holding two circles at radius `r1`: a 1 px brass line and a dashed one (`stroke-dasharray: 1.5 14`, 8 px wide) that reads as ticks. Last, add the reticle and flare divs.

`animate` runs WAAPI on `transform` and `opacity` only, `fill: 'both'`, with `transform-origin: var(--ox) var(--oy)`:
- `.ring-in` (`n`): `rotate` + `scale`, keyframes lash, hold, end;
- `.ring` (`n`): `opacity` only, so the backdrop fades with its barrel and the unrotated mask is not compounded;
- SVG `<g>` (`n`): same `rotate` and its own `opacity`, `transform-box: view-box`;
- reticle (`scale`, `opacity`), flare (`scaleX`, `opacity`), outlet (`rotate`, `scale`).

About 30 animated elements (21 on phones), 39 animations, below the budget. Return `Promise.all` of every `.finished`. The ghost itself stays transparent: an opaque ghost would hide the new page in the cleared centre. `prepare` also copies the live `.dial` phase onto the clones so the ambient ticks do not jump. Each clone is `inert` and stripped of ids. `cleanup` has nothing to restore, because the engine removes the ghost. The only durations and ring count live as constants at the top of `transition.js`. The mask is never animated; the reveal comes from each barrel rotating and fading, so it is not a growing circle. `will-change` is set only under `html[data-transit]`. `cleanup` cancels the outlet animation. `html[data-transit]` also sets `overflow: hidden` so the rotated outlet cannot create scrollbars.

Fallback: `dom` mode has a single path, so `?vt=0` runs the same transition. No `fallback` hook is needed. If the ghost's inner structure differs from the plan (more than one child), the builder wraps the whole ghost content instead, with the same result.

## Reduced motion
The engine swaps instantly and fades the outlet in over 120 ms; no hook runs. In `theme.css` the hero ring stops turning, hover peeks and link transitions are instant, and the reticle and flare are not drawn. All graticules and ticks stay as static decoration.

## Reuse
Copy `transition.css` and `transition.js`. They need no extra markup (the ghost, rings, SVG, reticle and flare are built in `prepare`). Set `--night` (ghost backdrop), `--brass` (bezels, reticle) and `--flare` on `:root`, and keep the persistent header above the ghost (`.masthead`, `position: sticky`, `z-index` over 50). Ring count and durations are constants at the top of `transition.js`.

## Risks
- Nine full-viewport masked layers, each rotating a page clone, are the cost. Phones get 6 rings; masks and transforms stay on the compositor, and there are no filters.
- `mask-image` needs the `-webkit-` prefix in older Chromium and Safari. Both are written out.
- Mask edges can leave a hairline between rings; the 1 px overlap and the brass bezel on every boundary cover it.
- The outlet rotates up to 2.2 degrees, so its corners can cross the viewport edge. `overflow: hidden` on `html` during the run and the `--night` body ground hide that.
- The old text turning up to 78 degrees is illegible by design; it is on screen for under 500 ms per ring and never flashes. The flare is a single low-contrast pass, well under 3 flashes per second.
- A queued second navigation waits at most 1000 ms; at `?rate=0.2` the transition takes 5 s, which stays under the engine's `4000 / rate` deadline.
