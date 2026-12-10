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
| 01 | — | seed | |
| 02 | — | seed | |
| 03 | — | seed | |
| 04 | — | seed | |
| 05 | — | seed | |
| 06 | — | seed | |
| 07 | — | seed | |
| 08 | — | seed | |
| 09 | — | seed | |
| 10 | — | seed | |
