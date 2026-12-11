# 10 · Baukasten

## Seed
Motion axis: physics (mass, gravity, collision, settling with weight). World: wooden toys and Bauhaus building blocks. Not this: a whole-page slide with a bounce ease. Here the page is a built tower of 14 solid blocks of different mass: it collapses through a trapdoor floor and the next page is built by dropping blocks, heaviest and lowest first.

## Concept
Lindner & Haas Tannwald Toy Works is a fictional workshop (est. 1927) that turns beech and lacquer into Bauhaus-style building sets. Visitors are parents, kindergarten teachers and collectors who browse sets, read bench notes and place orders. Every page is a small tower of blocks, and every block has been dropped three times before it ships. Turning a page is the drop test: the floor of the toy box opens, the old page tumbles out in clattering blocks, then the new page is stacked up from the floor, each block landing on the ones below it and settling with its own weight.

## Look
Palette (raw beech page, walnut play-mat, two lacquers, black ink):
- `--beech: #d4a86a` page paper and the face of every block; `--walnut: #3e281c` play-mat, shelf, flaps, dark panels
- `--ink: #1b1511` text and linework (8.3:1 on beech); `--chalk: #f7f3ea` text on lacquer and walnut
- `--lac-red: #d3191f` and `--lac-blue: #226a98` lacquer fills with chalk text (5.0:1 and 5.3:1); never used as text on beech

Type: Jost (800/600/400) for display, labels and weight stamps, because it is the geometric Bauhaus sans that toy catalogues of the period used. Literata (400/600, italic 400) for reading, a sturdy book serif that stays warm at 17 px. Fallbacks: Futura/Century Gothic/Arial and Georgia/serif.

Motifs and what they mean:
- Kindergarten forms: red square, blue circle, ink triangle, the first three shapes of a Bauhaus nursery set. Used as page marks and bullets.
- Weight stamps ("38 g", Jost 600, rounded outline) in a corner of every card: mass is the subject of the whole site.
- Drop tallies (groups of five bars) on cards and table rows: the three drop tests.
- Every panel is a block: a 3 px lacquer edge in a rotating red, blue, ink, walnut order and a 6 px darker underside. These are the same edges the transition pieces show when they crack apart.
- Beech grain: two faint repeating-linear-gradient layers, 2 px and 9 px.
- Persistent frame: a walnut toy-box rim, a 14 px shelf along the bottom made of two flaps and a 12 px rail on the left. It is the floor the blocks fall through and land on.
- Ambient: a plumb bob (ink, 12 px) hangs from the masthead and swings +-4 degrees over 7 s, a slow pendulum that never competes with the transition.

## Pages
- `baukasten` (landing): h1 "Every block is dropped three times before it ships." Beside it a stacked tower made of five CSS blocks (square, circle, plank, triangle, cube) with weight stamps, plus a drop-test counter ("Dropped this week: 41,208"). Disclosure: `<details>` "What is a drop test?" (1.2 m onto an oak floor, three times, rejected if a corner chips).
- `sets` (collection): h1 "Eight sets, from 24 to 240 blocks." Eight cards of different sizes in a 12-unit module (the same module as the cut map): No. 1 Starter, No. 2 Arch, No. 3 Bridge, No. 4 Tower, No. 5 Plank, No. 6 Rolling, No. 7 Studio, No. 8 Atelier. Each has a form glyph, block count, total weight and price. Disclosure: hover/focus peek showing "heaviest block, drop height, who it is for"; on touch devices the peek is always shown.
- `bench` (long-form): h1 "Why a block weighs what it weighs." Bench note by the workshop foreman, a metadata rail (author, date, wood, 6 min), three numbered sections (density, centre of mass, the drop), pull quote "A block that is light for its size is a block that lies about its size." SVG figure: a three-block tower with centre-of-mass dots, a plumb line and a tip-angle arc. Disclosure: `<details>` "Worked figure: when does the tower tip?".
- `order` (table and form): h1 "Weights and orders." A specification table (block type, size, weight in g, count in Set No. 4, tallies) that stacks to labelled rows at 640 px, and an order form (set `select`, quantity, name, delivery address, note) with real labels. Disclosure: `<details>` "Packing and shipping" with the crate weights.

## Transition storyboard
1200 ms. Signature easing `--ease-fall: cubic-bezier(.5,0,.85,.4)` (about t squared, a true fall). Secondary `--ease-hop: cubic-bezier(.2,.7,.5,1)` for the rebound. The viewport is cut into the same 14 blocks on a 12 x 8 unit map (areas 3 to 12 units; block mass = area): `[0,0,5,2] [5,0,3,3] [8,0,4,2] [8,2,2,3] [10,2,2,3] [0,2,2,3] [2,2,3,2] [2,4,3,1] [5,3,3,2] [0,5,4,3] [4,5,2,3] [6,5,3,2] [6,7,3,1] [9,5,3,3]` as `[x,y,w,h]`. Gravity `g` is scaled with viewport height so the timeline is the same on every screen. A block "rests on" another when they share an edge on the gravity side and overlap along it.
- 0-12% (0-140 ms), anticipation: the old page cracks into blocks. Lacquer edges fade in (100 ms) and the blocks rattle (+-2 px, +-0.5 degrees). At 100 ms the two shelf flaps and the left rail unlatch and swing open (to 88 degrees, 120 ms, ease-in).
- 12-52% (140-630 ms), collapse: old blocks are released tier by tier, supporters first. A block starts 50 ms after the last block it rests on has left (tiers at 140, 190, 240, 290 ms; the tier spacing shrinks when a stack is deeper than four tiers, as when gravity points left, so every block still lands by 910 ms). Each falls with `--ease-fall` out of the viewport. It has one glancing hit with the block it rested on: spin x1.5 and +-30 px sideways. All blocks are shoved away from `ctx.origin.x`: a click near the left edge sends the clatter right. Fall distance is about 250 to 800 px, so lower blocks go first and the top blocks leave last.
- 43-57% (520-680 ms): the flaps swing shut again before anything lands on them (half-way back up at the 600 ms poster frame).
- 32-76% (384-910 ms), build: the new page is released from above the viewport in the same tiers, bottom first. A block lands 70 ms after the last block it rests on has landed (tiers land at 700, 770, 840, 910 ms), so each one falls onto a block that has already settled. Blocks start a little off-axis, leaning from `ctx.origin.x`, as if dropped from the reader's finger, and straighten as they fall.
- 58-100% (700-1200 ms), settle: on contact each block hops by `36/area` px (a 12-unit block 3 px, a 3-unit plank 12 px), then rocks +-`6/sqrt(area)` degrees, three swings at 55% of the previous, 60 ms apart. When a block lands, the blocks it rests on dip 3 px for 80 ms (the thud). Small blocks bounce and rattle, big blocks barely move. The last block is still for good at 1200 ms.
- Persistent: masthead, frame rim and plumb bob never move. The shelf and rail are the only chrome that animates, and only as the floor opening.
- Back: gravity turns 90 degrees. The toy box is tipped onto its left side and `g` points to the left. The rail opens (hinged at its top, swinging out to the left), the shelf stays shut. The old blocks fall off the left edge, leftmost first, and the new blocks arrive from the right and stack against the left wall, leftmost first, with the same hop and rock. Support, order and spin are computed along `g`, so this is the same simulation on another axis. The shove comes from the stored origin.
- 50% poster frame (forward, 600 ms): the walnut mat shows over most of the screen with its felt dots. In the lower third, five old blocks (the large top block and its neighbours) tumble at 30 to 110 degrees, red and blue lacquer edges flashing, two of them in glancing contact, the last leaving the bottom edge. In the upper half three new blocks (the big bottom-left slab, the 3 x 3 square and the right-hand block) hang in the air tilted 6 to 12 degrees, their beech faces showing slices of the headline and a card. The two shelf flaps are half-way back up, like closing doors.

## Mechanism
`dom`, because the old page and the new page are each cut into 14 separate solid pieces with their own transforms, and View Transitions would only hand over two flat images. `prepare`: take the viewport rectangle, build `.blk` wrappers (absolute, `overflow: hidden`, size of the block plus 0.5 px of overlap against hairline seams), put a clone of the ghost content in each, offset by `-x,-y`, and hide the ghost's original content (`opacity: 0`) so only the blocks show. Each `.blk` has a child `.blk__edge` (inset box-shadow in the block's lacquer colour) that fades in. The plan (tier, release time, hop, spin, shove) is computed once per navigation by a small deterministic function seeded from the page slugs, then written as WAAPI keyframes. Each clone also hides (`content-visibility: hidden` with its measured size) every top-level page section that lies more than 24 px away from its block. Nothing runs by `setTimeout`: all timing is keyframe `offset`s over one 1200 ms duration.
- `swapped`: the real new page is now in the outlet. Hide it with `opacity: 0` (not `visibility`, because the engine focuses the new `h1`). Build a second layer `.stapel-build` the same way from the outlet content (ids stripped, `aria-hidden`, `inert`) and place it above the ghost.
- `animate`: 28 block animations (14 old, 14 new) of `transform` (translate + rotate, about 20 keyframes each: rattle, 8 fall samples, or 6 fall samples plus hop, rock and thud samples every 20 ms), 28 edge fades of `opacity`, and 3 chrome animations (two flaps and the rail) of `transform: rotate`. About 60 animations, no layout properties. Return `Promise.all` of every `.finished`.
- `cleanup`: set the outlet to `opacity: 1` and then remove both block layers. Final transforms are `none`, so the swap to the real page is pixel-identical.
- `will-change: transform` on `.blk` and the flaps only under `html[data-transit]`.
- Fallback: none needed. `dom` mode is the same code on every browser, so `?vt=0` looks identical. The builder must confirm the ghost's child structure in `shared/transit.js` before cutting it.

## Reduced motion
The engine swaps the page instantly and fades the outlet in over 120 ms; no hook runs, no blocks are built, the flaps stay shut. The plumb bob stops (shown hanging still), the hover peek stops transitioning, and the drop counter shows its final value.

## Reuse
Copy `transition.css` and `transition.js`. Add one element after the header: `<div class="stapel-floor" aria-hidden="true"><i class="flap flap--l"></i><i class="flap flap--r"></i><i class="rail"></i></div>`. Set on `:root`: `--stapel-mat` (the colour behind the blocks, walnut), `--stapel-edge-1` to `--stapel-edge-4` (the four edge colours) and `--stapel-total: 1200ms`. The outlet must fill the viewport so the 12 x 8 cut map lines up. The cut map is one array at the top of `transition.js`.

## Risks
- 28 cloned page layers: each clone only paints inside its block, but a very heavy page would cost. Pages are kept small, inline SVG only, and the clones drop `id`s and the ambient animations.
- A seam or 1 px jump at the handover from build layer to real page if fonts reflow: clones are made after fonts have been used by the real page, and the blocks overlap by 0.5 px.
- On a 390 px phone the blocks are tall and narrow (about 32 x 105 px per unit), so the rock angles are halved there.
- Pages taller than the viewport only show the first screen in the blocks; the engine scrolls to the top first, and the old page is cut at the scroll position it had.
- Flash safety: no block flashes; edge colours fade, they do not blink.
