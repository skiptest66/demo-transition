# 02 · Concourse

## Seed
Motion axis: a grid of discrete cells, each changing on its own in a staggered wave. World: a transit hall (departure boards, timetables, tickets). Not this: the whole grid fading at once. Here each cell is one split-flap module on a departure board, and the wave is the board updating itself.

## Concept
Lowmarch Central is a fictional 1887 terminus on the Fenland & Northern line, 14 platforms under one iron roof. Its site is the station's public face: what is boarding now, where the lines go, a historian's field notes, the timetable and a seat-reservation form. Visitors are commuters, day-trippers and rail enthusiasts who live by the board. Changing page is the board updating: the click picks a cell, and from that cell every module drops its top flap, then its bottom flap, in a ripple, until the whole concourse reads the new page.

## Look
Palette (flap black and amber lettering, buff ticket card, platform red and tile green):
- `--board: #17150f` flap black, hero boards, masthead, leaf shading
- `--amber: #f3b629` board lettering, hinge glint, focus ring on dark
- `--paper: #eadfc2` buff ticket card, the page paper and the leaf backing
- `--ink: #1d1a14` text on paper (13:1); `--tile: #1f5a46` "On time", rules, links on paper (6.6:1)
- `--card: #f6efdb` lighter ticket stock for cards, table and form fields (derived from `--paper`)
- `--signal: #c8412b` platform red: "Delayed", stamps; large type and icons only (3.9:1 on paper)

Type: Barlow Condensed (500/700, tabular figures) for board characters, headings, times and nav, because it is the railway signage voice and its caps survive in a narrow flap. Newsreader (400/600, italic for the quote) for reading text, because a literate timetable-note serif feels printed on ticket stock. Fallbacks: `'Arial Narrow', Impact, sans-serif` and `Georgia, serif`. The h1 is split into tiles by a small inline script in `index.html` (aria-label keeps the heading readable).

Motifs and what they mean:
- Module grid: the page background carries faint hairlines at the transition's cell size (`--cols` x `--rows`, 10 x 6, or 6 x 8 below 640 px) and a seam at each cell's mid-height. This is the foreshadowing: the board is already drawn before it flips.
- Flap tiles: every `h1` is set one letter per dark tile with a horizontal seam through it, like a board line. The letters flip in late after a transition.
- Tickets: collection items are buff Edmondson-style cards with punched side notches (CSS mask), a perforated stub and a serial number.
- Platform roundels: nav items carry a green numeral disc (1-4), as on a platform sign.
- Station clock in the masthead, with a sweeping second hand (ambient). One status cell on the landing board flips "On time" and "Boarding" every 9 s (ambient, one flap, no flashing).

## Pages
- `hall` (landing): h1 "Everything leaves from Lowmarch". A large dark departure board of 6 rows (time, destination, platform, status with a tile or signal marker) on the left, and on the right the lede, a "next boarding" ticket and three facts. Disclosure: hover/focus peek on a board row slides out the calling points; on touch it is always shown under the row.
- `lines` (collection): h1 "Lines and destinations". A dark module-strip lede, then eight ticket cards (Saltreach, Wyvern Cross, Orrin Bridge, Haldane Sands, Pellam Junction, Dunmere, Kettlewick, Ashby Fen): journey time, class, route code, serial. Disclosure: hover/focus tears the stub open to show first and last train.
- `notes` (long-form): h1 "The board that would not stop clicking". Field note by the station archivist on keeping the 1962 flap indicator running: metadata rail, three headed sections, a pull quote, and an SVG cross-section of a flap module (drum, 52 flaps, hinge pin, motor cam) with labelled leaders and a text alternative. Disclosure: `<details>` "What is on the alphabet drum".
- `timetable` (table and form): h1 "Saturday timetable and seat reservations". 8-row timetable (stacks to labelled rows at 640 px) and a reservation form (name, email, service select, date, class radio, notes), all with real labels. Disclosure: a `<dialog>` "Fare and seat rules", opened from a button.

## Transition storyboard
Total about 970 ms at rate 1. Leaf easing `--ease-fall: cubic-bezier(.6,.04,.98,.34)` (gravity, accelerating); one secondary curve `cubic-bezier(.2,.7,.2,1)` for the late arrivals. Grid: 10 x 6 on desktop, 6 x 8 on a 390 px phone, covering everything below the masthead. Each cell is two leaves: the top half hinged at the cell's mid line, the bottom half hinged at the same line.
- 0-11% (0-110 ms), anticipation: the old page is whole. The seam overlay (cell outlines plus each cell's mid seam, 1 px `--board` at 35%) draws in. The board is "waking": hairlines appear across the old page.
- 11-75%, main move: the wave runs. Per cell `delay = 110 + d*400 + hash(r,c)*40` ms, where `d` (0 to 1) is 0.7 * column distance + 0.3 * row distance from the origin cell, each normalised by the farthest cell, and `hash` is a fixed 0..1 value from `(7r + 13c) mod 5 / 4` (so the jitter is 0 to 40 ms). Then the cell runs on its own: the top leaf drops, 230 ms (`rotateX 0 to -90deg`, with a shade overlay 0 to 55%), and 200 ms later the bottom leaf drops, 230 ms (`rotateX 0 to 90deg`). Edge-on leaves vanish and show the new page underneath.
- 75-100% (settle, ends about 980 ms): the new page's `h1` tiles flip in (`rotateX 90deg to 0`, 260 ms each, starting at 450 ms, their starts spread evenly over 240 ms whatever the letter count, so a 30-letter title still ends inside the wave), then the status cells (680 ms) and ticket stubs (700 ms) land last. Small parts arrive late.
- Origin: `ctx.origin` picks the cell where the wave starts, so the ripple is centred on the finger. The ripple is a wide ellipse, faster across the columns than down the rows.
- Persistent: the masthead (clock, nav) sits above the ghost (`z-index` 60) and never moves. The clock hand keeps sweeping.
- Back: a deliberate reverse, not a copy. The wave converges: `d` is inverted, so it starts at the far corners and finishes on the stored origin cell. Each cell runs in the opposite order, bottom leaf first (rising to `rotateX 90deg`), then the top leaf. The board is "un-reading". Anticipation is the same.
- 50% poster frame (about 485 ms): a ticket-buff page with a dark departure board hero on the left. Around the click point (a nav link in the masthead, so the wave starts at the top row, centre-left), a ragged wedge of the grid has already vanished and shows the new page (its dark strip lede and tiled h1). Around it is a band 2 to 3 cells wide in mid-flip. There, top leaves hang at 30-80 degrees as foreshortened dark slabs, each with a thin amber glint along its hinge, while the bottom halves of the old page are still in place beneath. The seam hairlines cross the untouched old page on the right. The edge of the wave is ragged because of the jitter, so no two neighbouring cells match. The masthead stays crisp across the top.

## Mechanism
`dom`, because the old page must be cut into many independent pieces. In `prepare`: read the masthead height and compute cols and rows (10 x 6, or 6 x 8 below 640 px). Take the ghost's placed inner clone, and for each cell make two `.fl-leaf` wrappers (a fixed box at the half-cell rect, `overflow: hidden`, `background: var(--paper)`) each holding a clone of that inner element, offset by `(-x, -y)`. Remove the original inner clone and add the seam overlay. That makes 120 leaves on desktop and 96 on a phone, plus 1 seam element, within the budget. To keep the click cheap, each clone also gets `content-visibility: hidden` on every big block box (taller than 40 px, not inline) that lies outside its leaf window, pinned to its measured width and height so nothing shifts; ids are stripped from the ghost before cloning and leaves are `inert`. Measured in headless Edge: `prepare` about 80 to 200 ms, frames near 60 fps afterwards. Cell sizes are integers (cell height is even) and leaves overlap by 1 px (width, and the bottom leaf's height), so no hairline cracks show. The ghost's own background stays transparent, so a gone leaf shows the new page in the outlet; the opaque backing lives on each leaf. The ghost gets `perspective: none`; each keyframe uses its own `perspective(700px) rotateX(...)`, so every cell has its own vanishing point.
`animate`: for each leaf call `el.animate([...], { delay, duration: 230, easing, fill: 'both' })` with `transform` and the shade `opacity`, and return `Promise.all` of the `.finished` values. Direction comes from `ctx.dir`, the origin cell from `ctx.origin` and the viewport rect. The last keyframe sets leaf `visibility: hidden`, so a finished leaf is gone without any cleanup; the engine removes the whole ghost, leaves and seam overlay included. Animated properties: `transform` and `opacity` only. `will-change: transform` is set under `html[data-transit]` only. The h1 tile, status cell and stub landings are plain CSS animations in `theme.css`, keyed to `html[data-transit="run"]` and switched off inside the ghost (`[data-transit-ghost] * { animation: none }`).
Fallback with `?vt=0`: nothing to do, because `dom` mode never uses View Transitions. The same code runs on every browser.

## Reduced motion
The engine swaps pages instantly and fades the outlet in over 120 ms; `prepare` and `animate` are not called. The clock sweep, the status cell flip and the h1 tile flips stop; the clock shows a fixed time, tiles are flat and every status cell is in its final state. Hover peeks switch without a slide.

## Reuse
Copy `transition.css` and `transition.js`. Needed in the host site: a sticky header with class `masthead` and `z-index` above 50; `--paper` (the page background colour), `--board` and `--amber` on `:root`; and optional `--cols` and `--rows` (the theme sets them; the script falls back to 10 and 6). Nothing else is required. The h1 tile markup and the seam background in `theme.css` are optional garnish.

## Risks
- Cloning the page 96 to 120 times costs time and memory. Pages are about 100 to 150 nodes, off-window blocks skip layout, `will-change` is set only during a run, and the engine throws the ghost away at the end. Per-cell masks on the old ticket page were the worst offender before pruning.
- Subpixel seams between leaves: integer sizes and 1 px overlap. Focusable or autoplaying content inside clones is made `inert` by the ghost already.
- Per-element `perspective()` in keyframes needs `transform-style` care: the leaves are flat siblings, so no `preserve-3d` is needed. Safari clip and rotate is only at risk if `overflow: hidden` is moved onto a rotating parent. Keep it on the leaf itself.
- Delay spread is the budget: keep the wave under 450 ms and a leaf under 240 ms so a queued second navigation never feels like lag.
- `--signal` is below 4.5:1 on paper: use it only for large type and stamps. Small status text is `--ink` with a red marker.
