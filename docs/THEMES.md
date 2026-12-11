# Themes: seeds and status

Each theme gets a seed before any design starts. The seed is fixed, and the theme author invents everything else.

- **Motion axis:** the geometry the transition must be built on.
- **World:** the material culture the whole theme comes from.
- **Not this:** the obvious version of the seed. It does not count as meeting the seed.

Back to [AGENTS.md](../AGENTS.md).

## Seeds

| # | Folder | Motion axis | World | Not this |
|---|---|---|---|---|
| 00 | `00-scanner` | Linear sweep, top to bottom | Blueprint and cyanotype drawing office | — (reference theme, ported from an earlier site) |
| 01 | `01-radial` | Radial, from the exact point the reader clicked | Precision optics: lenses, apertures, observatories | A circle `clip-path` that simply grows |
| 02 | `02-grid` | A grid of discrete cells, each changing on its own in a staggered wave | A transit hall: departure boards, timetables, tickets | The whole grid fading at once |
| 03 | `03-fold` | 3D folding with real perspective: creases and hinges | Paper craft: origami, folded maps, pop-up books | A single card flip |
| 04 | `04-fluid` | Organic, noise-driven boundaries with no straight edges | Ink and water: sumi-e, marbling (ebru), dye baths | A soft blurred circle |
| 05 | `05-glyph` | The letters themselves carry the change | A type foundry: letterpress, metal type, composing sticks | Random-character "hacker" scramble |
| 06 | `06-plates` | The page arrives as separate colour plates that converge into registration | Risograph, screen-print and zine culture | RGB-split glitch |
| 07 | `07-shard` | Fragmentation into polygons that move as rigid pieces | Stained glass, mosaic, leaded windows | Random triangles exploding outward |
| 08 | `08-signal` | Signal behaviour: sync loss, interference, phosphor decay | Analog broadcast studio and oscilloscope lab | Jittery `text-shadow` glitch; any top-to-bottom sweep (that is 00's signature) |
| 09 | `09-weave` | Interlaced strips, warp and weft: the new page is woven in | Textiles: looms, ikat, tartan, embroidery | Venetian blinds |
| 10 | `10-gravity` | Physics: mass, gravity, collision, settling with weight | Wooden toys and Bauhaus building blocks | A whole-page slide with a bounce ease |

## Status

The status values are:

- **seed:** only the seed exists.
- **brief:** `BRIEF.md` is written and waiting for review.
- **approved:** the owner has approved the brief.
- **built:** `npm run verify -- NN` passes and the orchestrator has seen the frames.

| # | Name | Status | Notes |
|---|---|---|---|
| 00 | Scanner | built | Ported in session A; drawing office "Brackwater & Pyne" |
| 01 | Helicoid | built | Orrin & Vale Optical Works; dom, 9 annuli twist and fade outward from the click |
| 02 | Concourse | built | Lowmarch Central terminus; dom, 10 x 6 split-flap cells, two leaves each, rippling from the click |
| 03 | Valley Fold | built | Harrow & Vane map press; dom, 6 nested hinged leaves fold as an accordion, then pack and tuck left |
| 04 | Gel-Git | built | Tarn & Tine marbling atelier; dom, 3 noisy dye rings bloom from the click, then a comb shears them into feathers |
| 05 | Distribution | built | Crowfoot & Ledger foundry; dom, shared title letters slide as metal sorts, the other letters' page columns drop into the case |
| 06 | Third Pull | built | Sallow Street riso co-op; dom, 3 ink-separated plates per page swing in around the click pin and snap into register |
| 07 | Came | built | Tolley & Crane glaziers; dom, about 30 panes cut along the lead travel as rigid bodies on a clockwise gyre; new panes wheel in and seat. Redone after B11 (first draft flipped panes in place, too close to 02) |
| 08 | Relock | built | Tarnhill Signal Works; dom, 24 bands (16 below 600 px) tear sideways in a beat order, collapse to decaying phosphor lines, new page fills in line by line and relocks |
| 09 | Selvedge | built | Hollin Brae Loom House; dom, old page as 12 warp strips (6 at 640 px or less), new page shot through as 8 checker-masked weft rows, then the warp is drawn out; back turns the cloth a quarter |
| 10 | Baukasten | built | Lindner & Haas toy works; dom, 14 weighted blocks fall through a trapdoor, the new page is stacked bottom-first and settles by mass; back tips the box so gravity pulls left |
