# 03 · Valley Fold

## Seed
Motion axis: 3D folding with real perspective, creases and hinges. World: paper craft (origami, folded maps, pop-up books). Not this: a single card flip. Here the page is a pocket map made of hinged leaves that collapse like a concertina, then pack and turn, in one continuous nested-hinge mechanism.

## Concept
Harrow & Vane is a fictional press (est. 1911) that prints folding walking maps of the invented Carrow Fells. Its site is the shop and the workshop notebook for Sheet 7, "Skelder Edge". Visitors are hillwalkers, outdoor-shop buyers and map collectors. Leaving a page is closing the map: the creases give, the pleats collapse in a wave toward the spine, the bundle is turned flat into a packet and tucked away to the left, uncovering the next sheet. Going back, the earlier sheet is drawn out of its packet and opened over the current one.

## Look
Palette (survey paper, ink, footpath red, water, kraft packet):
- `--paper: #f2e8d2` page; `--paper-2: #e0d0a8` leaf shade, table bands, cards
- `--ink: #1c2a2b` text and linework (about 12:1 on paper)
- `--path: #b23a1f` footpaths, stamps, links (4.9:1 on paper, fine for text)
- `--water: #285f84` water, hachure, the form's rules (5.6:1)
- `--kraft: #a9825a` the packet cover (verso of the folded leaves), tabs, the order slip

Type: Fraunces (600/900, italic for hill names) for display, because its soft, slightly wonky serif looks like engraved map lettering. Alegreya Sans (400/500/700) for reading, because it is a humanist guidebook face that holds at 17 px. Fallbacks: Georgia and "Trebuchet MS".

Motifs and what they mean:
- **Crease grid.** Every page background carries 6 vertical creases (4 under 640 px) and one horizontal crease at 50%. Each crease is a 1 px ink line at 14% with a 1 px paper-white line beside it, and the columns between them alternate 3% light and dark. These are the exact seams the transition hinges on, so the pages foreshadow the fold.
- **Fold notation.** Section rules are drawn as origami lines: dash-dot for mountain folds, dashes for valley folds. The legend in the masthead uses the same two strokes.
- **Contours and graticule.** SVG contour rings, easting and northing ticks on the margins: it is a map, so everything sits on a grid.
- **Walker.** A small path-red dot follows a dotted footpath across the hero (SVG `stroke-dashoffset`, 90 s loop). A slow light band (a gradient on a `transform` layer, 60 s) travels over the hero creases, like sun on a folded sheet. Both stop under reduced motion.
- **Masthead.** A slim kraft strip: "Harrow & Vane" left, the four pages as map-legend entries with tiny SVG symbols (footpath, spot height, contour, post office). It never moves. Labels are "Sheet 7", "Series", "Notes", "Post"; under 640 px the name shortens to "H&V". A mountain/valley stroke legend sits at the right above 1000 px.

## Pages
- `#/sheet`, "Sheet 7: Skelder Edge", landing. `h1`: "Open it on the hill. Close it in one move." Layout: asymmetric over the 6-column crease grid. The headline and lede span columns 1-4. A folded map cover (SVG contours, hachure, a red path) sits in columns 4-6, tilted `rotateY(-14deg)` under CSS perspective, so it shows a pleated map. Below it is a strip of three facts (scale 1:25 000, 6 leaves, 105 x 210 mm folded). Disclosure: `<details>` "The Harrow fold" with a six-step SVG fold diagram.
- `#/series`, "The series", collection. Eight map covers in a 4 x 2 grid: Skelder Edge, Tarn Hollin, Wether Gate, Low Marrow, Ashby Scar, Cold Fell, Brannock Water, Gullet Pass. Each cover is a CSS pleated rectangle (repeating gradients, kraft spine). Disclosure: hover or focus makes the front flap hinge open (`rotateY(-62deg)` from the left edge, 260 ms) over the details: scale, area, revision year, waterproof or paper. On touch devices (no hover) the details are always shown.
- `#/notes`, "Seven creases and a lie", long-form field note about why the Carrow series folds the way it does. Layout: narrow marginal rail on the left (author, date, a fold key with mountain and valley strokes), main column, pull quote across two columns, three `h2` sections. Figure: an SVG Z-fold plan with labelled leaves and arrows (with `<title>` and a text caption). Disclosure: `<details>` "Folding order for the pocket packet".
- `#/post`, "Order by post", form and table. Layout: a kraft order slip with a dashed perforated edge (labelled fields: sheet, finish, quantity, name, address, note, submit) beside a price table of finishes (Paper, Tear-proof, Mounted) by sheet size, which stacks to labelled rows at 640 px. Disclosure: `<details>` "Postage and returns".

All copy is invented English in the voice of an old map press. Each page has one `h1`. Focus rings are 3 px `--path` outlines with a 3 px paper gap.

## Transition storyboard
1000 ms. Signature easing `--ease-fold: cubic-bezier(.55, .06, .24, 1)`; secondary `--ease-settle: cubic-bezier(.3, 1.35, .5, 1)` for the last paper flutter. N = 6 leaves (4 under 640 px), each W/N wide, hinged to the one before it, leaf 0 at the left spine. Leaf i >= 1 turns about its left edge by `rotateY(+t)` for leaf 1 (it recedes from the reader) and `rotateY(-2t)`, `rotateY(+2t)` alternating for the rest, so the leaves zigzag: a real accordion. The sign is chosen so that the packing turn (`rotateY(-90deg)`) lands the packet on screen at the left, not off it. The masthead stays still. `ctx.origin` sets `perspective-origin`, so the vanishing point is where the reader pressed.

Forward (the map closes):
- **0-15% (0-150 ms) anticipation.** The rig appears over the old page, seamless. The creases give: t goes 0 to 6 degrees, leaf shading fades 0 to 0.25. The page seems to draw breath.
- **15-60% (150-600 ms) the wave.** t goes 6 to 84 degrees. The free end folds first: leaf 5 starts at 150 ms, leaf 1 at 230 ms (stagger 20 ms), all end at 600 ms, with a gentle ease-in-out so the middle of the wave is still wide. The pleats close from the right toward the spine, and the new page, already swapped beneath, is uncovered on the right. Shading deepens to 0.5, odd leaves dark, even leaves light.
- **60-85% (600-850 ms) the packing.** The whole bundle is a rigid body now. The rig root turns `rotateY(0 to -90deg)` about the spine edge, which swings the edge-on pleats round to face the reader as a flat packet at the left. The nearest leaf shows the kraft cover with a blind stamp (a cover plate on the last face fades in, because with an even leaf count the nearest leaf would otherwise show its printed face). Perspective lifts it about 20% larger.
- **85-100% (850-1000 ms) tuck and settle.** The packet slides `translateX` by -1.3 leaf widths, off the left edge. In the same span the new page's `.arrive` items (up to 8: `h1`, kicker, first cards or rows) rise 10 px and fade in, 30 ms apart, from 450 ms on. Small parts land late.

Back (the map opens): the earlier sheet is drawn out of its packet and unfolds over the current page, so the keyframes run in the reverse order, on the *new* page's clone, with the stagger mirrored (leaf 1 first, so the wave opens from the spine outward).
- **0-15%** the packet slides in from the left edge to the spine.
- **15-40%** it turns `rotateY(-90deg to 0)`, edge-on.
- **40-92%** the pleats open, t 84 to 6 degrees, wave from the spine out.
- **92-100%** the last flutter, t 6 to 0 with `--ease-settle`, shading fades to 0. The old page lies under the unfolding leaves the whole time.

50% poster frame (500 ms, forward): masthead strip intact at the top. Under it, the left 35-45% of the viewport holds six leaves of the old page as a zigzag of paper at about 65-70 degrees. Leaves alternate light paper and darker shaded paper, with highlight hairlines on the creases. Leaf widths shrink toward the vanishing point, so the nearest pleats look broad and the far ones narrow. The right 55% is already the new sheet, headline mid-rise, with a soft dark gap under each pleat edge. It reads as a map being closed in a hand.

## Mechanism
`dom`. The accordion needs nested `preserve-3d` hinges with real perspective, and `vt` only offers two flat images. One path serves both the View Transitions and the no-API case, so there is no separate fallback to build.
- `prepare` (forward) builds the rig from `ctx.outlet`'s old content, before the swap. `swapped` (back) builds it from the new content, after the swap. The rig is a fixed layer from the masthead's bottom edge to the viewport bottom, with `perspective: 1600px` and `perspective-origin` from `--ox` and `--oy`. Each rig is `inert` and `aria-hidden`.
- Structure: `.fold-rig > .fold-fp (leaf 0, also the root that turns and tucks) > (.fold-face, .fold-verso, .fold-fp (leaf 1) > (...))`. Each `.fp` is `preserve-3d`, `transform-origin: 0 50%`, placed at `left: 100%` of its parent. `.face` has `overflow: hidden` and `backface-visibility: hidden`, and holds a clone of the page offset by `-i * W/N`. The leaf contains the next leaf as a sibling of the face, never inside it, because `overflow` and `clip-path` would flatten the 3D chain. `.verso` is `rotateY(180deg)`, kraft paper with print. Each face also holds one `.fold-shade` div, whose `opacity` animates; the last face also holds `.fold-cover`.
- Pieces: 6 leaves x (face, verso, shade), one cover plate and up to 8 `.arrive` items: 21 animated nodes, plus 6 page clones. 4 leaves under 640 px.
- Properties animated (WAAPI, `fill: both`, created paused in `prepare` or `swapped`, played in `animate`, which returns `Promise.all` of the `.finished` promises): `transform` on each `.fold-fp` (the hinge angle; leaf 0 also carries turn and tuck), and `opacity` on `.fold-shade`, `.fold-cover` and `.arrive` items (which also rise 10 px). Nothing else, no layout properties. Durations and delays derive from constants at the top of `transition.js`. No `setTimeout`.
- Ghost: forward, `[data-transit-ghost]` is `visibility: hidden` because the rig carries the old page. Back, the ghost stays opaque in `--paper` and holds the old page under the rig.
- Origin: only `perspective-origin`. Direction: `ctx.dir` picks the rig source and the keyframe order. `cleanup` removes the rig.
- Fallback when View Transitions are missing or `?vt=0`: identical, because `dom` mode does not use the API.

## Reduced motion
The engine swaps instantly and fades the outlet in over 120 ms. No rig is built. In `theme.css` the walker, the light band and the flap hover transitions stop, and the flap details show in their final state.

## Reuse
Copy `transition.css` and `transition.js`. Needs: a persistent `.masthead` with a known height (`--mast-h` on `:root`), an optional `.arrive` class on the page items that should land late, a page root with the paper background, and the custom properties `--fold-paper` (leaf and ghost background), `--fold-verso` (packet cover) and `--fold-shade` (shadow colour). The creases in the page background are optional decoration. The rig builds itself; no extra markup.

## Risks
- Safari needs `-webkit-backface-visibility` and is fussy about `preserve-3d` with `overflow: hidden`. The structure keeps every clipped face a leaf of the 3D tree, never a parent.
- Sub-pixel seams between leaves: overscan each face by 0.5 px and round `--pw` to whole pixels.
- Six page clones of a long page cost paint time. Clones drop ambient animations (`animation: none` under `.fold-clone`), and `will-change: transform` is set only while `html[data-transit]` is present.
- Leaves at exactly 90 degrees are invisible, so the pleat angle stops at 84. Packed leaves are already spread in z by the pleat depth, so they do not z-fight.
- The rig clones only the viewport slice of a long page: the engine scrolls to top after the swap, so back is correct, and forward shows what the reader was looking at.
- 1000 ms is long for a queued second navigation; the engine's last-wins queue keeps it from stacking.
- The packet turn passes close to the camera at about 1.2x scale. If clipped, lower the turn's `translateZ` or raise `perspective`. No change to the engine is needed.
