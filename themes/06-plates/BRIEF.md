# 06 · Third Pull

## Seed
Motion axis: the page arrives as separate colour plates that converge into registration. World: Risograph, screen-print and zine culture. Not this: RGB-split glitch. Here the page is authored as ink separations (yellow, pink, blue). Each one is a real plate of the page, not a colour-channel copy of a screenshot, and the click point is the registration pin they lock around.

## Concept
Third Pull is a fictional risograph co-op and zine library in a Sallow Street basement. Its members book "drum hours", print small-run zines and trade them from a rack by the door. Visitors are zine makers, illustrators and neighbours with a flyer to run off. Moving to another page is a print run: the old sheet slips off register and leaves plate by plate, then the new sheet is pulled in three passes (yellow, pink, blue) that swing in around the pin you clicked and click into register.

## Look
Palette (real riso inks overprinting on uncoated stock; overprints are never painted, they come from `mix-blend-mode: multiply`):
- `--stock: #eceeed` paper, a cool recycled grey-white; `--yellow: #ffd60a` slabs and fills, never text
- `--pink: #f0338f` display type 28 px and up, circles, stamps (3.3:1, large type only); `--blue: #1f5fe0` all body text, rules, marks (4.9:1)
- Overprints, shown only where inks cross: `--poppy: #f02b06` (pink over yellow), `--violet: #1d137e` (pink over blue)

Type: Bricolage Grotesque (800 and 700, `wdth` axis narrow for headings) for titles, because its ink-trap quirks look like a duplicator's own display face. Courier Prime (400/700) for reading text and labels, because zines are typed, photocopied and stapled. Fallbacks: Arial Narrow/Impact and Courier New/monospace.

Motifs and what they mean:
- Registration crosses (circle plus crosshair) in each page corner are what a printer aligns the plates by. A matching ring sits in the masthead.
- A colour bar (yellow, pink, blue, poppy, violet squares) runs under every `h1`. It is the swatch strip printers keep to check ink density.
- Every `h1` has its yellow slab 4 px and 0.6 deg off register, a deliberate flaw that shows what the transition fixes.
- Halftone dots (`radial-gradient`, 7 px pitch) fill shadows and cover art, as in a riso.
- Staple marks and a hand-numbered "edition of 120" stamp keep it a zine, not a brochure.
- Ambient: the `h1` slab creeps 0 to 3 px on a 9 s loop (drum creep). Nothing else loops.

Foreshadowing: every ink-bearing element has exactly one ink class (`k-y`, `k-p`, `k-b`) and blends with multiply, so each page is already a stack of three plates. The home hero is a Venn of three overprinting circles.

## Pages
- `home`: "Print it in three passes." Landing. Hero Venn poster, lede, "Book a drum hour" link, a "Currently on the drum" list of three jobs. Disclosure: `<details>` "How a three-pass print works" (pass order, drying, why the blue goes last).
- `rack`: "The Zine Rack". Collection of 8 zines, as a 4 x 2 grid (2 x 4 on a phone): Tide Tables for Bad Swimmers, Allotment Almanac No. 4, Bus Route 31 Annotated, Moths of the Car Park, A Field Guide to Municipal Benches, Tenants' Handbook (Damp Edition), Soft Hours: a Nap Atlas, Sourdough Liability Waiver. Covers are CSS shapes in the three inks. Disclosure: hover or focus peek splits the cover into its three plates (each 6 px apart) and shows pages, edition size and inks. On touch the notes are always shown.
- `essay`: "In Praise of the Third Pull". Long-form field note by Maren Oduya. Metadata rail, three headed sections, a pull quote in pink display type, and an SVG figure: three plates exploded diagonally around a registration pin. Disclosure: `<details>` "Press notes" (drum, paper weight, ink coverage).
- `book`: "Book the Drum". Table and form. A drum-hours table (Mon to Sat, three slots, price per 100 sheets, stacks to labelled rows at 640 px) and a booking form with labelled fields: name, email, zine title, page count, stock (select), inks (three checkboxes), notes. Disclosure: `<details>` "File prep rules" (one grey-scale file per ink, 300 dpi).

## Transition storyboard
Forward 960 ms, back 840 ms. `--ease-pull: cubic-bezier(0.2, 0.9, 0.25, 1)` for every drift. `--ease-snap: cubic-bezier(0.34, 1.56, 0.64, 1)` for the last lock only. All plates rotate and scale about `var(--ox) var(--oy)`, so the pin point is the one place that never misregisters. Distances grow with the distance from the click, as with a real pin.
- 0-14% (0-135 ms) anticipation. A blue registration pin (28 px ring and crosshair) scales 0.4 to 1 at the origin. The old page, already three plates in register, slips apart: each moves 8 px along its own vector and turns 0.4 deg.
- 14-58% (135-555 ms) old plates leave. Yellow, then pink (+40 ms), then blue (+80 ms), lasting 260, 300 and 340 ms, so the blue text plate is still a washed ghost at the poster frame. Forward vectors: yellow (5vw, -3vh) +2.5 deg; pink (-6vw, 2vh) -3 deg; blue (-4vw, 6vh) -2 deg, scale 1.04. Each holds opacity 1 for the first 30%, then drops to 0.
- 26-93% (250-890 ms) new plates converge. Yellow delay 250, pink 310, blue 370, each 520 ms, so the text plate lands last. Start states, all at opacity 0 rising to 1 by 30%:
  - yellow: translate(-7vw, 5vh) rotate(-3.5deg) scale(1.07)
  - pink: translate(6vw, -5vh) rotate(2.8deg) scale(0.94)
  - blue: translate(9vw, 4vh) rotate(4.2deg) scale(1.03)
  - Each plate parks 1.5 px off at 86% of its run, then clicks to identity on `--ease-snap`.
- 83-100% (800-960 ms) lock. The pin ring pulses once (scale 1 to 2.2, opacity 1 to 0, 160 ms). The masthead ring does the same. The ghost is removed and the live page shows, identical to the plates.
- Persistent: masthead, nav and HUD (opaque `--stock` bar above the ghost), so plates slide in under it like paper into a feed slot.
- Origin: the pin and the transform-origin of all six plates. Pointer click gives the pointer position, keyboard gives the link centre.
- Back (840 ms, pin at the origin stored for the entry being left): the sheet is lifted off the pins. Old plates leave in reverse order (blue, pink, yellow), collapsing toward the pin (scale to 0.9, rotation reversed, fade). New plates rise from underneath (scale 0.92, vectors mirrored in x, rotation reversed) in the order blue 220, pink 270, yellow 320 ms, each 460 ms, and lock with the same snap.
- 50% poster frame (480 ms forward). A blue ring and crosshair sits at the click point. The old blue text plate is a washed ghost at about 35% opacity, shifted down-left. The new yellow slabs and circle are almost home (under 1 vw off). The pink headline and circle are up and slightly to the right (about 1 vw), tilted half a degree. The blue text plate is about 2.5 vw to the right, tilted 1 deg and about 70% opaque, so every line of copy shows doubled against the pink. (The eased curves make these values what the timing yields at 480 ms.) Violet shows where pink crosses blue, and poppy where pink crosses yellow. Stock shows round the edges, and the masthead is sharp and steady above it.

## Mechanism
`dom`, because the page must be cut into its three inks, and View Transitions only capture whole-page images. `prepare`: for each ink, clone the ghost's content into a `.plate` layer (fixed, `inset: 0`, `mix-blend-mode: multiply`, `overflow: hidden`), then hide the ghost's original content. `swapped`: for each ink, clone the new outlet content into a `.plate` layer placed at the outlet's rectangle. `html[data-transit="run"] [data-outlet] { opacity: 0 }` (opacity, so the engine's `h1` focus holds) hides the live page until the engine clears the attribute. Old plate copies resume ambient loops at the live phase, so frame 0 has no jump. New plates start at `opacity: 0`. Build a pin element in the ghost at the origin. `animate`: WAAPI on 6 plates and the pin, with `delay`, `fill: both` and `transform-origin` set from `ctx.origin`. Return `Promise.all` of the `.finished` promises, plus the masthead ring pulse. Everything runs on the animation timeline, with no timers.

Plate CSS (`transition.css`): every ink-bearing paint in `theme.css` reads `var(--paint)`. In a plate layer `--paint` is the plate's ink on elements of that ink class and their descendants (until another ink class), and `transparent` elsewhere. Plates therefore show true separations, and three plates multiplied give the page. `[data-transit-ghost]` gets an opaque `--stock` backdrop.

Animated: `transform` and `opacity` only. Pieces: 6 plates, 1 pin, 1 masthead ring, so 8 animations. Each plate holds a copy of its page, so DOM weight is about 6 times one page, about 1,500 nodes at most. `will-change: transform` is set only under `html[data-transit]`.

Fallback (`?vt=0` or no View Transitions): none needed, because `dom` mode is the live-DOM path and `fallback` is never used. `?vt=0` looks identical.

## Reduced motion
Hooks do not run. The engine swaps instantly and fades the outlet in over 120 ms. The `h1` drum-creep loop stops (the slab stays 4 px off). The hover peek still splits the cover plates, but with `transition: none`. The pin and plates never exist.

## Reuse
Copy `transition.css` and `transition.js`. The host site must tag ink-bearing elements with `k-y`, `k-p` or `k-b` (one per element), and paint them through `var(--paint)` with `mix-blend-mode: multiply`. Set `--stock`, `--yellow`, `--pink` and `--blue` on `:root`. The masthead needs an opaque background and `z-index` above the ghost, plus an optional `.reg-ring` element for the pulse. The theme's real page must not use opaque stock-coloured boxes, since a plate cannot knock them out.

## Risks
- Three or more full-viewport multiply layers cost fill rate on low-end phones. Layers are static bitmaps that only transform, and there are never more than 6 at once.
- Plate fidelity depends on the one-ink-per-element rule. A stray untagged coloured element would appear only in the live page and pop in at the end. The builder checks this on the sheet.
- The ghost's inner structure comes from the engine. The builder clones whatever the ghost holds and inspects `sheet.png` at frame 0 for a visible jump.
- Pages taller than the viewport are clipped to the viewport during the run, and the engine scrolls to top first.
- No flashing: one 160 ms ring pulse per transition. Poppy and pink never fill the screen at full strength in one frame, since they arrive over 520 ms.
