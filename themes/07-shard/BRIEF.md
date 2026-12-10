# 07 · Came

## Seed
Motion axis: fragmentation into polygons that move as rigid pieces. World: stained glass, mosaic, leaded windows. Not this: random triangles exploding outward. Here the fragments are the real panes of a leaded window (lozenge quarries and a roundel), cut along its lead lines, and they travel on a shared clockwise gyre instead of bursting.

## Concept
Tolley & Crane is a fictional glaziers' studio in the fictional town of Marrowgate. It restores and re-leads church, almshouse and guildhall windows. Visitors are churchwardens, conservation officers and heritage trustees who compare windows, read field notes and book an assessment. Turning a page is re-leading the window: every pane slips along its came and is unseated, the whole light turns on a clockwise gyre carrying the old panes away through the leading, and the new page's panes wheel in on the same current and are seated one by one.

## Look
Palette (oxblood ruby ground, frosted glass text, lead lines, cerulean and opal accents, pale sky behind the glass):
- `--oxblood: #3b0b1a` page ground; `--ruby: #5a1228` raised panels; `--ruby-hi: #8a1d3d` pane tints, buttons
- `--lead: #120709` came lines and deepest shadow; `--frost: #f3eef0` text; `--frost-2: #cdbfc6` secondary text
- `--cerulean: #5fb0e6` links, focus, kickers; `--opal: #e8a1b8` small accents and stamps; `--sky: #bcd7e8` light behind the panes (transition holes)

Type: Grenze Gotisch (700/500) for titles, window names and numerals, because it is a gothic texture hand that nods to the lettering on church glass yet stays legible at 40 px. EB Garamond (400/500/italic) for reading text at 18 px, because it holds up as light text on a dark ground. Fallbacks: "Old English Text MT", Georgia, serif and "Palatino Linotype", Georgia, serif.

Motifs and what they mean:
- The lead lattice: a fixed overlay of hairline cames (1 px, 22% frost) over every page. It is the same geometry the transition cuts along, so the pages already look cut into panes.
- Quarries (diamond panes, leaning 28 degrees) are the lattice cell. Section dividers are a came line with a soldered node (a small dot) at each end; list bullets are tiny lozenges.
- Roundel: a bullseye disc ringed by eight petals. It is the masthead emblem and the gyre's eye. It turns 90 degrees in step with every transition.
- Sun patch: a soft citrine-white shaft, `--sky` at 18% alpha, drifts slowly across the landing hero over 40 s, like light moving over a church floor. It stops under reduced motion.
- Glass art (cards, hero) is CSS or inline SVG only: panes filled with `--ruby-hi`, `--cerulean`, `--opal` and flat `--sky` gradients, each cut by 3 px lead lines.

## Pages
- `home` (Landing): h1 "We mend the light that passes through." Lede, two buttons (see the ledger, book an assessment). Hero: an inline SVG lancet window of 17 quarries with a roundel top and drifting sun patch. A strip of three facts (est. 1893, 212 windows, one cartoon per light). Disclosure: `<details>` "A glazier's vocabulary" (came, quarry, pot-metal, cartoon, putty).
- `windows` (Collection): h1 "The Ledger of Windows." Eight restored windows as cards with a lozenge or arched CSS glass thumbnail, name (St Olwen's East Light, Fish Hall Rose, Corder Chapel Lancets and so on), year, pane count and state chip. Disclosure: hover/focus peek of a "glazier's note" on each card; on touch devices (no hover) the note is always shown.
- `notes` (Long-form): h1 "Re-leading the East Light." Metadata rail (author, date, windows, reading time), three numbered sections, a pull quote and an SVG cross-section of an H-section came with glass edge, cement and putty, annotated with leaders. Disclosure: `<details>` "Materials and quantities".
- `commission` (Form and table): h1 "Book an assessment." Left: a form with labelled name, email, building, window type (select), condition checkboxes and message. Right: a rates and timing table (survey, protective glazing, repair, full re-leading) that stacks into labelled rows at 640 px. Disclosure: `<details>` "What happens after you send this".

## Transition storyboard
1000 ms in total. Pieces are pre-eased in JS (`s*s*(3-2s)`, 10 keyframes per piece) and played linear; the lattice and glint use `cubic-bezier(0.55, 0.05, 0.25, 1)`. The window is 31 pieces at 1280 x 800: a roundel (1 disc and 8 petals) at 50%, 48% of the viewport with a radius of 27% of the short side, and 22 quarries around it (quarry edge = 1.5 x the roundel radius). The "clock" value of a piece is its angle around the roundel, measured clockwise from a start angle, as 0 to 1. The start angle is the direction of `ctx.origin` seen from the roundel (12 o'clock if the origin is within 12% of the short side of the roundel, which is the `Transit.go()` case).
- 0-15% (anticipation): the lead lattice thickens from the 1 px hairline to 4 px lead at full strength (bold group opacity 0 to 1 over 0-150 ms). The piece under the origin unseats first (delay 0 ms). Every old pane slips 8 px along its own came diagonal and tilts 1.5 degrees in the 60 ms before its release; the slip then melts into the flight.
- 15-82% (main move, old page): pane release delay is 40 + clock x 380 ms, flight 400 ms. (The first draft said 260 / 440, which has every pane released by 30% and cannot give the poster frame's still-seated upper left; the wider spread does.) Each pane follows a clockwise spiral around the roundel: angle gains 110 degrees for inner pieces down to 40 degrees for outer ones, radius grows from its own radius to just past the viewport corner (exponent 1.8, so tangential motion dominates and the pane arcs rather than bursts), while it spins on its own by an authored 25-170 degrees (alternating sign). The pane is a rigid body: only `translate` and `rotate` animate.
- 15-100% (the new page): new panes start beyond the viewport on the opposite phase of the same gyre (old exit angle plus 180 degrees) and travel inwards on a clockwise spiral to their slot. Delay is 150 + clock x 330 ms, flight 520 ms (the earlier 290 / 210 / 500 could not have new panes almost home at 500 ms). Each pane spins in at 70% of its exit spin, overshoots by 3 degrees at 90% of its flight, then seats at 0 degrees. A pale glint (a 20% wide diagonal gradient, `--sky` at 35%) crosses each pane over the last 40% of its flight.
- 85-100% (settle): the lead lattice thins back from 4 px to the hairline. The ghost is removed and the live page, which sits exactly under the last pane positions, is revealed.
- Persistent chrome: the masthead and the lead lattice never move. Between 0% and 100% the masthead emblem turns 90 degrees clockwise.
- Origin: only sets the start angle and the first unseated pane. The motion does not radiate from the click.
- Back: the gyre runs counterclockwise (angle gains and spin signs inverted, clock measured counterclockwise). Old panes leave on the reversed path that forward uses to bring panes in. New panes arrive on the reversed path that forward uses to send panes out. The slip nudge runs the opposite way along the came, and the emblem turns 90 degrees back.
- 50% poster frame (500 ms): the full-viewport black lead lattice at 4 px lies over bare pale-blue sky (`#bcd7e8`) showing through most cells of the right and lower half, with a few old ruby quarries still arcing downward and clockwise, tilted 40 to 120 degrees. In the lower left, old pieces are mid-spiral with cut-off lines of old text. In the upper right, new-page quarries (oxblood ground, frost headline fragments) are almost home, tilted 10 to 40 degrees. The upper left is the old page, its last panes still nearly seated and only just unseated. This reading assumes the click came from the masthead, so the clock starts at 12 o'clock. Roundel petals sit as a rotated ring of eight pieces near the centre.

## Mechanism
`dom`, because the old page must be cut into polygons and two whole-page snapshots cannot be split by View Transitions. One table builds the geometry: a lozenge lattice leaning 28 degrees with a gentle sine warp (so the quarries differ in size, like hand-blown glass), a roundel cut out of the middle, and the viewport edges clipping the outer quarries. It uses no random numbers, so it is identical on every run. It is built in px from the viewport size and rebuilt on resize. Lattice vertices within 0.22 quarry of a viewport edge snap to it (no sliver pieces), and each piece's clip polygon is grown 0.75 px so seated neighbours overlap instead of showing seams. The same table draws the lattice `<svg class="came">` (fine group always visible, bold group animated).
- `prepare`: take `ctx.ghost.firstElementChild` (`transition.css` gives the ghost `--shard-sky` and `overflow: hidden`). For each cell make a `div.shard` sized to the cell's bounding box, with `clip-path: polygon(...)` in local px and `transform-origin` at the cell centroid. Inside it put a deep clone of the old page, offset by the negative bounding-box origin, with ids and names removed (the pieces carry a `--shard-paper` background). Blocks that are flex or grid items and lie wholly outside a piece's box are pinned to their measured size with `content-visibility: hidden`. Then remove the original clone. Sized pieces (not viewport-sized) keep the total painted layer area near 1.5 viewports.
- `swapped`: build the new set the same way from a clone of `ctx.outlet` placed at its viewport rectangle, above the old set and starting off-screen.
- `animate`: one WAAPI animation per piece (`transform` as `translate` then `rotate`, `fill: 'both'`), the lattice bold group (`opacity`), the emblem (`rotate`) and the glints (`transform`). All are returned as `Promise.all` of `.finished`. Nothing uses a timer; every phase uses `delay`.
- Counts: 31 old pieces, 31 new pieces, 31 glints, 2 chrome animations: 95 animated elements at 1280 x 800, within budget. Phone (under 640 px): roundel of 6 petals plus disc (radius 35% of the width) and 15 quarries, 22 pieces per set, 68 animated elements.
- `will-change: transform` is set on `.shard` only while `html[data-transit]` is present. The page itself is in `theme.css`; `transition.*` reads `--shard-sky`, `--shard-paper`, `--shard-lead`.
- Fallback: `dom` mode never touches View Transitions, so `?vt=0` runs the identical path.

## Reduced motion
The engine swaps instantly and fades the outlet in over 120 ms. No pieces, glints or lattice thickening run. The emblem stays still and the sun patch drift stops (`animation: none`). The hairline lattice stays as a still decoration.

## Reuse
Copy `transition.css` and `transition.js`. Add one element outside the swapped content, after the header: `<svg class="came" aria-hidden="true"><g class="came-fine"></g><g class="came-bold"></g></svg>` (fixed, full viewport, `pointer-events: none`). Set `--shard-sky`, `--shard-paper` (page background) and `--shard-lead` on `:root`. Give the persistent header the class `masthead` with `z-index` above the ghost, and mark the emblem `.emblem`. Tune `ROUNDEL` (centre as a fraction of the viewport, radius as a fraction of the short side) and `QUARRY` (quarry edge as a multiple of the roundel radius; keep it at or above 1.3 or quarries get cut twice by the roundel) at the top of `transition.js`. The `.came` overlay rules live in `transition.css`.

## Risks
- DOM clones: about 60 deep clones of a page per transition (page weight times 60), on top of the ghost. The pages are kept to about 250 nodes, and the clones drop ids and are `inert`. A slow phone may drop frames; the 1000 ms budget caps the cost.
- Layer memory: about 60 composited layers. They are sized to piece bounding boxes (not the full viewport). Pieces that finish are hidden with `visibility: hidden` through `fill`.
- Form values and open `<details>` are not copied into clones faithfully; the clones are visual only and may show an empty field mid-flight.
- Luminance: the sky holes are brighter than the ground. The pieces release over 260 ms, so there is never a full-screen flash, and holes stay under 3 pulses per second.
- Clone fonts and layout must match the live page. Clones are rendered at the same width as the outlet, so wrapping is identical.
