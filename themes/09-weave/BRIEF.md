# 09 · Selvedge

## Seed
Motion axis: interlaced strips, warp and weft: the new page is woven in. World: textiles (looms, ikat, tartan, embroidery). Not this: Venetian blinds. Here the old page is the warp on a loom, the new page is the weft shot across it, and every crossing goes over or under like real plain weave.

## Concept
Hollin Brae Loom House is a fictional hand-loom mill in the Scottish borders that weaves tartans and ikat lengths to order and publishes its pattern library online. Visitors are interior designers, kilt-makers and hobby weavers who browse setts, read how a cloth is built and commission a length. Turning a page is weaving: the old page hangs as vertical warp threads, the shuttle shoots the new page through it row by row, then the warp is drawn out and only the new cloth is left.

## Look
Palette (rose-clay dyed ground, dye-pot accents, all named after the dyes):
- `--clay: #e6c4b6` page ground; `--linen: #f6efe4` cards and swatch cells; `--cutch: #2a1c16` ink, masthead, gaps between threads
- `--madder: #e8613a` signal: stripes, hover, links on dark; `--fustic: #7d8a22` olive stripe, ikat green; `--lac: #5d2744` plum headings, deep stripe
- Text is `--cutch` on `--clay` (about 11:1) or `--linen` on `--cutch`. Madder on cutch is about 5:1. Fustic is decoration only.

Type: Young Serif (400) for titles and sampler lettering: a sturdy, slightly woolly serif that sits well when stitched. Karla (400/600/700) for text and table figures, a warm grotesque that stays clear at 17 px. Fallbacks: Georgia / Cambria and Segoe UI / Arial.

Motifs and what they mean:
- Tartan sett: two stripe sets crossing at right angles (`repeating-linear-gradient` x2, 85% opacity second layer). It is the whole transition drawn flat, and it frames every h1.
- Weaving draft: a black and linen cell diagram. Used as the hover peek and as the article figure. A faint 12 x 8 plain-weave checker sits in the page background, the same cell grid the transition uses.
- Selvedge: the masthead's lower edge is a 6 px woven-edge band (alternating `--cutch`, `--madder`, `--linen` dashes). It never moves and is the one fixed edge of the cloth.
- Cross-stitch: small x marks are the list bullets and the underline of each h1 (stitches draw in after the transition).
- A tiny shuttle SVG drifts along the selvedge (16 s loop, ambient, stops under reduced motion).

## Pages
- `home`, landing: h1 "Two threads, one argument." Lede, a 360 px tartan swatch built in CSS with the stripes labelled by thread count, a "Cloth of the month" strip, two buttons. Disclosure: `<details>` "What is a sett?" with a short explanation and a 4-cell draft.
- `setts`, collection: the Sett Book. Eight cards (Kell Burn, Ravenscar Check, Marram Ikat, Dunlin Twill, Heron Water, Corbie Houndstooth, Larch Ikat, Vane Tartan), each with a CSS swatch, ends per inch and weave type. Disclosure: hover/focus peek flips the swatch to its draft grid and shows picks per inch. On touch the draft is always shown under the card.
- `draft`, long-form: "How a pattern gets into a cloth". Metadata rail (author, loom, hours), three h2 sections, a pull quote, and an SVG weaving draft (threading, tie-up, treadling, drawdown) with a text alternative. Disclosure: `<details>` "Read the draft aloud" with the thread order as text.
- `commission`, form and table: "Commission a length". Left, a form with labelled fields (name, email, sett select, length in metres, width, notes). Right, the warping schedule table (loom, sett, ends, status, due), stacking to labelled rows at 640 px. Disclosure: `<details>` "How we price a length".

## Transition storyboard
Forward 1030 ms, back 1070 ms. One signature easing `cubic-bezier(0.5, 0, 0.2, 1)` (the treadle: slow lift, quick drop); one secondary `cubic-bezier(0.2, 0.7, 0.2, 1)` for the anticipation only. Grid on desktop: 12 columns x 8 rows over the viewport below the masthead; on phone 6 x 8. Cell parity: weft is over when (column + row) is even.

Forward (old = warp, new = weft):
- 0-14% (0-140 ms), tension: the old page is cut into 12 vertical strips. Even strips lift 8 px, odd strips drop 8 px, every strip scales to `scaleX(0.97)` so hairlines open and glimpses of the new page show between threads. The column under the reader's pointer (`ctx.origin.x`) lifts 18 px and the shade layer fades in (0 to 1).
- 14-68% (140-692 ms), the shuttle: 8 new-page rows slide in, row j starting at 140 + 36 j ms, 300 ms each. Even rows enter from the left, odd rows from the right (the shuttle goes back and forth). The row nearest the pointer's side decides whether row 0 enters from the left or the right. Each row shows only in its "over" cells (a fixed checker mask), so across a row the weft passes over one warp strip and under the next.
- 68-100% (700-1028 ms), draw out: the warp strips leave vertically, even ones up, odd ones down, `translateY` to plus or minus 105% of the viewport height, starting at 700 + 8 i ms, 240 ms each. The plucked column goes first. The real new page is underneath, so each gap becomes the finished cloth. The shade layer fades out from 85%. After that, the h1 cross-stitch underline draws in (theme.css, 400 ms) and each block's running-stitch top edge sews in, late by 40 ms per block. While the weave runs, the real page and the weft clones show the stitches unsewn.
- Chrome: masthead and selvedge never move. They sit above the ghost.

Back (a different story: the cloth is turned a quarter and unpicked). The old page is cut into 8 horizontal rows (now the warp on the turned cloth) and the new page into 12 columns (now the weft). Parity flips, so the reader sees the reverse face of the cloth.
- 0-14% tension: even rows shift 8 px left, odd rows 8 px right, `scaleY(0.97)`; the plucked row (from the stored `ctx.origin.y`) shifts 18 px.
- 14-68% (140-704 ms): new-page columns drop in vertically, even from the top, odd from the bottom, starting at 140 + 24 i ms, 300 ms each, ordered right to left.
- 68-100% (712-1064 ms): old rows are pulled out sideways, even to the left, odd to the right, starting at 712 + 16 j ms, 240 ms each, ordered bottom to top, plucked row first.

50% poster frame (about 515 ms forward): a 12 x 8 checkerboard of two pages. In the top four rows the grid is complete: dark-brown hairlines, and in alternating cells the new page (linen cards, plum h1 fragment) sits next to the old page's tartan swatch and madder stripes, so the pages are visibly interlaced. In rows 5-8 the weft strips are still sliding in from alternating sides, so their windows show smeared, offset slices of the new page. Faint thread lines and a soft shade lie over the whole cloth. The masthead and selvedge band are intact on top.

## Mechanism
`dom`, because the old page is cut into many pieces and the new page must be cut as well, which View Transitions snapshots cannot do. Pieces per forward run on desktop: 12 base strips + 8 weft rows + 1 shade layer = 21 animated elements (6 + 8 + 1 on phone). Back is 8 + 12 + 1.
- `prepare(ctx)`: read `ctx.ghost`'s inner element. For each warp strip build a wrapper (`position:absolute`, strip rectangle, `overflow:hidden`) holding a clone of that inner element, offset by `-i * cellWidth`. Hide the original inner. Set `--cw` and `--rh` on the ghost. The ghost stays transparent (no backdrop): gaps show the real new page.
- Clones are opaque because the outlet (`.cloth`) carries the clay ground and the checker, and each clone gets `min-height` of the band. Blocks (`.blk`) that start below the viewport get `content-visibility: hidden` with their measured size, so 20 clones stay cheap. `swapped(ctx)`: clone `ctx.outlet` (drop its `data-outlet` attribute, mark `inert` and `aria-hidden`) into one weft wrapper per row, positioned at the outlet's rectangle. Each wrapper is static and has the checker mask (`mask-image: linear-gradient(90deg, #000 50%, transparent 50%)`, `mask-size: calc(var(--cw) * 2) 100%`, `mask-position-x` shifted by 0 or one cell by row parity, both `-webkit-` and unprefixed). The inner clone is the moving part. A `.wv-shade` layer with thread lines is appended last. This fixed-mask-over-moving-content is what makes the weave read as over and under.
- `animate(ctx)`: one WAAPI animation per piece, with `transform` keyframes whose offsets come from the constants at the top of `transition.js`, plus `opacity` on the shade. Delays come from the stagger. It returns `Promise.all` of every `.finished`.
- Properties animated: `transform` and `opacity` only. `will-change: transform` only under `html[data-transit]`.
- Fallback: `dom` mode has one live-DOM path, so `?vt=0` runs the same code and looks the same. There is no separate fallback.
- Origin: `ctx.origin.x` (forward) or `ctx.origin.y` (back) picks the plucked thread. The origin is not a centre the weave grows from.
- Constants at the top of `transition.js`: `COLS`, `ROWS`, stagger and duration for each phase, parity.

## Reduced motion
The engine swaps instantly and fades the outlet in over 120 ms. The shuttle drift, hover transitions, stitch draw-in and block arrival stop; the page shows in its final state. No strips are built.

## Reuse
Copy `transition.css` and `transition.js`. Needs: a persistent header with a z-index above 50, a full-width `main data-outlet` under it, and the custom properties `--weave-shade` (thread-line colour, default `rgba(42,28,22,.35)`) and `--weave-gap` (colour behind hairlines, default transparent). Pages must be styled by classes, not by `[data-outlet]` descendants, because every strip is a clone outside the outlet. Page blocks need a `.blk` class for the clone pruning, and the outlet needs an opaque background. Set `COLS` and `ROWS` to suit the content scale.

## Risks
- 20 clones of one page is the heaviest part. Pages are short (about 150 DOM nodes) so that is about 3,000 nodes at most; the pieces are animated by `transform` only. If a frame sheet shows dropped frames, reduce `COLS` to 10.
- `mask-image` needs Chrome 120+ or Safari 15.4+ (with the `-webkit-` prefix); with it missing, the weft would cover the warp fully, which still reads as a row-by-row wipe.
- Tall pages: only the viewport band is cut into strips; the engine scrolls to top first, and the old clone keeps its scroll offset.
- A 1 px gap between strips can antialias to a visible seam at fractional cell widths, so `--cw` and `--rh` are rounded to whole pixels in `prepare`.
- Strong repetition of alternating cells could be read as flicker if slow-mo is off; no element changes opacity more than once per transition, so there is no flashing.
