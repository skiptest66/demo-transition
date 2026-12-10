# 05 · Distribution

## Seed
Motion axis: the letters themselves carry the change. World: a type foundry (letterpress, metal type, composing sticks). Not this: random-character "hacker" scramble. Here every page title is a real line of sorts. The letters two titles share are the only things that stay and travel; everything else is distributed to the case and set anew.

## Concept
Crowfoot & Ledger is a fictional letter foundry (est. 1868, Tanner's Row, Halesworth) that still casts metal type. Its visitors are small presses, printmaking students and typographers who order founts and read the cutting-room notes. Each page opens on its title set as one line of letterspaced capitals in a composing stick. Turning the page distributes the old line: the shared letters turn to metal and slide to their new seats while the page columns under the other letters drop into the case, and the missing letters are set into the stick from above.

## Look
Palette (rag paper, letterpress black, type metal, rubric red, brass stick):
- `--paper: #efe6d2` page; `--ink: #17140f` text and letterpress black (about 15:1 on paper)
- `--lead: #7f878d` type metal body and hairlines; `--lead-hi: #c5cbcf` the face of a sort in motion
- `--rubric: #b8321f` red ink: initials, stamps, small marks only (4.8:1 on paper; never full-area, never flashing)
- `--brass: #7d5e14` composing stick, rules, kickers (4.8:1 on paper)

Type: Abril Fatface for the title band, specimen glyphs and prices, because a Victorian fat face is what a foundry shows off. Libre Caslon Text (400/700, italic 400) for reading text, because Caslon is the book face every English foundry cast and sold, and it stays calm at 18 px. Fallbacks: "Bodoni MT", Georgia, serif and "Big Caslon", Georgia, serif.

Motifs:
- The title band: letters spread across the full measure (`display:flex`, one equal cell per letter, centred, so the cuts fall on the cell edges), a brass knee block at the left end and a 3 px brass rule below. This is the composing stick.
- A 1 px `--lead` hairline sits at every cut between letters and fades down the page for 160 px. These are the cuts the transition will make, so the pages show their own seams.
- A pica ruler under the band: 12 px ticks, numerals every 6 (ticks are CSS gradients; numerals come from a CSS counter over 16 empty `<i>` cells).
- A "sort" figure drawn in CSS (a tall lead block, three nicks, a mirrored letter on its face) because type is cut in reverse.
- Rubric stamps ("In stock", "Cast to order") set like rubrication.
- Ambient: a thin metal sheen crosses the title band every 9 s (`transform` only), as light across a tray of type.

## Pages
All four start with `.band` (`<h1>` = a screen-reader title plus one `aria-hidden` `.ch` span per letter with `data-c`). Title letters are chosen to overlap.
- `foundry` (FOUNDRY), landing: hero line "We cast the letters other people's words are made of.", a lede, a link to the founts, and the CSS sort figure beside three casting figures (sorts cast this week, alloy, mould temperature). Disclosure: `<details>` "What is a fount?".
- `founts` (FOUNTS), collection: eight compartments laid out like a job case, with larger ones for the commoner faces (4 columns, 2 on a phone). Each holds a giant glyph, face name, size and weight of fount. Disclosure: hover/focus peek of the cutter's note and sorts count; always visible on touch.
- `notes` (NOTES), long-form: "Cutting a punch", a metadata rail (cutter, date, steel), three numbered sections, a rubric drop cap, a pull quote, and an SVG figure of punch, copper matrix and cast sort with hatch and leaders. Disclosure: `<details>` "Glossary: counterpunch, matrix, justify".
- `order` (ORDER), table and form: a table of six founts (face, size, weight in lb, price; stacks to labelled rows at 640 px) and an order slip with labelled fields (press name, face select, size, quantity, cased or loose radios, note). Disclosure: `<details>` "How we weigh a fount".

Shared letters (order-preserving, longest common subsequence): FOUNDRY to FOUNTS keeps F O U N; FOUNTS to NOTES keeps O T S; FOUNDRY to ORDER keeps O D R; NOTES to ORDER keeps O E. Pairs with none keep nothing, and the whole line is distributed.

## Transition storyboard
1000 ms at rate 1. Signature easing `--ease-set: cubic-bezier(.6,.02,.2,1)` (travels and seats with a tap). Secondary `--ease-drop: cubic-bezier(.5,0,1,.6)` (gravity, drops only). Forward:
- Setup: the old page is cut into one column per old letter. Boundaries sit at the midpoints between letter centres, so each column is a sort standing on its foot with its letter at the head. The letters shared with the new title also get a tight "tile" (a plain letter box, not a clone), above the columns. A dark case tray, with one divider per cut, waits under the bottom edge.
- 0-15% (0-150 ms), anticipation: every column lifts 6 px. Each tile fills with `--lead-hi` and the letter turns black, as if the sort were picked up; tiles lift 10 px. The tray slides up 36 px, then rises to full height by 45% and stays until 90%.
- 15-75% (150-750 ms), main move:
  - Columns fall 400 ms each with `--ease-drop`, tilted 1.2-2.4 degrees alternately left and right, vanishing behind the tray. Delay is 16 ms times rank, where rank is by distance from `ctx.origin.x` (nearest column first). The new page shows in the holes.
  - Tiles slide sideways to the matching letter's new seat over 550 ms with `--ease-set`, staying lifted.
  - The new page's real letters for the shared positions stay hidden until their tile lands. The rest wait above the band.
- 75-100% (750-1000 ms), settle: tiles lower 10 px and melt back to paper (the sort is "seated"); each remaining new letter drops in from above the band (`translateY(-120%)` to 3% to 0, 280 ms, 30 ms apart, starting at 450 ms), so letters arrive across 45-95%. New page blocks below the band rise 12 px and fade in from 300 ms, 40 ms apart, up to 6 blocks. The tray slides away from 900 ms.
- Persistent: masthead and nav never move. Origin: it sets the fall order of the columns.
- Back: "un-distribution", not a copy. The columns are pressed down 6 px (0-15%), then lifted off upward, `--ease-drop` mirrored, rotating the opposite way, and leave behind the masthead (no tray). Rank is farthest from the stored origin first, so they converge on it. New letters rise from below the band (`translateY(+120%)`) and new blocks settle down from -12 px. Tiles travel the same way.
- 50% poster frame: under the masthead is the title band. In it, one to four lead-grey tiles with black fat-face letters (F O U N for the first hop) are mid-slide and lifted 10 px. Around and below them, the old page's columns are cut into narrow paper slabs with hairline edges. Each hangs at its own height and tilt, the nearest-to-pointer ones already half behind the dark tray. The new page shows in the gaps with its first blocks half faded in, and the first new letters are entering the band from its top edge.

## Mechanism
`dom`. The old page must be cut into many columns that fall on their own, which one `vt` snapshot cannot do.
- `prepare(ctx)`: clone the ghost's inner element once per column (tiles are plain letter boxes); strip `id`s. Each piece is an absolute box with `overflow:hidden`, a paper background and the clone offset by its own origin. Hide the original inner element and make the ghost background transparent. Measure the old `.ch` rects and the `.band` rect. Build the tray (1 element + one divider per cut, max 8) in the ghost layer, above the pieces.
- `swapped(ctx)`: read the new `.ch` rects. Match old letters to new letters by `data-c` with a small longest-common-subsequence routine to get the kept pairs, then build the tiles.
- `animate(ctx)`: WAAPI on `transform` and `opacity` of the pieces; the tile's `background-color` is the only other property. Letters in the new outlet are animated with `transform` and `opacity` (fill `backwards`). The delays in the storyboard are `delay` options. Returns `Promise.all` of every `.finished`.
- `cleanup(ctx)`: remove the tray; the engine removes the ghost.
- Count: up to 9 columns, 6 tiles, 8 dividers, 9 new letters and 6 blocks, about 40 animated elements in the worst case (FOUNDRY to FOUNTS is about 27). Page clones: one per old letter (7, 6, 5, 5 columns); pages are 55 to 100 nodes, `prepare` takes 20 to 50 ms. `will-change` only under `html[data-transit]`.
- Fallback: `mode: 'dom'` already runs on the live-DOM path, so `?vt=0` looks the same. If the old title band is scrolled out of the viewport, no tiles are made and all letters are distributed.

## Reduced motion
The engine swaps instantly and fades the outlet in over 120 ms; no hook runs, so no tray or tiles. The sheen loop stops, and hover and peek transitions are off. The pages show the final state, with hairlines and the stick intact.

## Reuse
Copy `transition.css` and `transition.js`. Pages need a first-child `.band` holding an `h1` of `.ch[data-c]` letter spans in a flex row, and no `id`s inside pages. Set `--glyph-paper`, `--glyph-metal`, `--glyph-tray` on `:root`. Give the masthead `z-index` above 50 so the pieces pass behind it.

## Risks
- Cloning the old page about 9 to 15 times costs memory on very long pages; the pieces are static, so only compositing is paid for.
- Title letters must be one line with wide gaps. On 390 px, 9 letters at 13vw (about 50 px) fit, and the narrow columns are cut mid-word because they are falling anyway.
- If the page is scrolled before navigating, the title band may not be visible, so tiles are skipped (see Mechanism).
- Fat-face glyph widths shift if the Google font fails to load, but the rects are measured live.
- The sheen and hairline fade are drawn with gradients and `transform` only, with no filters.
