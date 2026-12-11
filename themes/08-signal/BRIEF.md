# 08 · Relock

## Seed
Motion axis: Signal behaviour: sync loss, interference, phosphor decay. World: analog broadcast studio and oscilloscope lab. Not this: jittery `text-shadow` glitch; any top-to-bottom sweep. Here the page is a picture on a tube: it loses horizontal hold, tears, collapses into decaying phosphor lines, and a new picture relocks out of the raster.

## Concept
Tarnhill Signal Works is a fictional transmission and test lab on a hill above a river town. It calibrates and hires out studio monitors, waveform monitors, vectorscopes and sync generators to regional stations. Visitors are station engineers, studio managers and restorers who want a bench slot or a part. Turning to another page is a loss of lock: the old picture tears into 24 scanline bands that slide apart, collapse to hairlines and fade like P7 phosphor, then the new picture fills in line by line and snaps back into hold.

## Look
Palette (instrument faceplate enamel, dark tube, one phosphor, one lamp):
- `--panel: #bfc9bd` sage-grey enamel ground; `--panel-2: #a4b0a3` bezels, hairlines, recessed strips
- `--ink: #151b1a` text and engraved lettering (about 9:1 on panel); `--ink-2: #3b4642` secondary text (about 6:1)
- `--crt: #0b100e` the tube, dark inset windows, the dark behind the tearing page
- `--p7: #b9e24a` long-persistence yellow-green phosphor (traces, hairlines, lit "LOCK" lamp), only ever on `--crt` or as light on the faceplate
- `--flash: #e4f7ff` the blue-white P7 flash at first strike, used in the transition only
- `--tally: #d6322a` on-air lamp and one stamp per page, small areas only, never animated

Type: Michroma (400) for titles, model numbers and engraved labels, because its wide capitals are what instrument faceplates are lettered in. IBM Plex Sans (400/600) for reading text, because it is plain and sharp at 17 px beside a wide display face. Fallbacks: Eurostile, Arial Black; Segoe UI, Arial.

Motifs and what they mean:
- A faint 8 px raster of horizontal lines on every panel is the scan itself, and the same 8 px pitch the new page fills from.
- 24 engraved notch ticks down the left and right bezel of every page are the 24 bands the picture will tear along.
- Graticule windows (CRT insets with 10 x 8 divisions) hold the figures. Each `h1` has a short sync-pulse trace under it.
- The masthead is a rack faceplate: four rotary-switch positions as nav, and a round LOCK lamp (lit `--p7`) that drops out during a transition.
- Ambient: the hero trace's phase drifts slowly sideways over 14 s. It is a horizontal drift, never a sweep.

## Pages
- `carrier` (landing): h1 "Keep the picture locked." with lede, a large graticule window with a drifting sine trace and a strip of seven test-card bars, a `--tally` "Calibrated in-house" stamp, three short stat plates (bench years, instruments, stations served). Disclosure: `<details>` "What does locked mean on our bench?" and a hover/focus peek on the LOCK lamp.
- `bench` (collection): h1 "The bench", eight instrument cards in a 4 x 2 grid (WM-410 waveform monitor, VS-12 vectorscope, SPG-9 sync generator, a 17-inch studio line monitor, test signal generator, delay line, distribution amplifier, time-base corrector). Each has model, role, weekly hire rate and a status lamp. Disclosure: hover/focus peek turns the card into a mini CRT with a trace and the calibration note; always visible on touch.
- `notes` (long-form): h1 "The night the picture rolled at Tarnhill", a field note with metadata rail, three numbered sections, a pull quote, and an SVG figure of one line of composite video (sync tip, back porch, colour burst, active picture, labelled) in a graticule window. Disclosure: `<details>` "Measurements taken on site".
- `booking` (table and form): h1 "Book a line-up slot". A timetable of eight slots (time, bench, engineer, status chip) that stacks to labelled rows at 640 px, and a form with labelled fields (name, station, instrument `<select>`, date, fault description, a checkbox). Disclosure: `<details>` "What to bring to the bench".

## Transition storyboard
1000 ms total at rate 1. Signature easing `--ease-hold: cubic-bezier(0.5, 0, 0.2, 1)` for slides, collapse and raster fill. Secondary `--ease-decay: cubic-bezier(0.12, 0.7, 0.25, 1)` for phosphor decay and hold ringing. Moire layers run linear.
- Setup (0 ms): the `ghost` is cut into 24 equal horizontal bands. A dark `--crt` tube layer sits under the outlet and over the page background. The new page is already in the outlet, hidden by its opacity and mask.
- 0-15% (anticipation, hold slips): LOCK lamp drops to 10%. Each band slides sideways a little (about 0.1 x its final offset, up to 4 vw), in a standing wave across the bands. Dark slivers of tube show at the torn edges. Two moire gratings fade in to 14% opacity.
- 15-60% (main, tear and collapse): each band has its own delay of 0-240 ms, taken from a beat envelope, not top to bottom (adjacent bands are often 100+ ms apart). It slides to its offset `a` (8 to 42 vw, sign by the standing wave), then in about 115 ms collapses with `scaleY` to 0.05 about its own centre line, turning into a hairline. As it collapses a `--flash` layer pulses once and a `--p7` layer reaches full opacity. The gratings drift (one moves -9% of its width) and the fringes crawl across the dark.
- 60-100% (settle, decay and relock): the hairlines keep sliding and decay: wrapper opacity goes 1, 0.5, 0.15, 0 (phosphor persistence, with `--p7` as the afterglow). From 48% the new page fills: outlet opacity 0.15 to 1 and its raster mask grows from 1 px lines per 8 px to full coverage over 520 ms. In the same span it rings horizontally: translateX 5 vw, -2.6 vw, 1.3 vw, -0.5 vw, 0 (hold regained). The tube fades out over 70-100%, the gratings out over 50-85%, and the LOCK lamp relights at 90-100%.
- Persistent chrome: the masthead faceplate never moves (z-index above ghost); only its lamp reacts.
- Origin: `ctx.origin.y` picks the pivot band `i0` (floor(y / viewport height x 24)). The standing-wave sign is `sign(sin(2 pi x 1.5 x (i - i0) / 24))`, so the line under the pointer is the node: it moves least and collapses first. It is a pivot, not an outward spread.
- Back ("retune the tape"): offsets are mirrored (sign flipped); band delays follow two interlaced fields (odd bands 0-100 ms, even bands 120-240 ms) instead of the beat order; the ringing starts at -5 vw; the moire gratings are rotated 4 degrees, so the fringes run the other way.
- 50% poster frame (500 ms): a dark `#0b100e` screen under an intact sage faceplate masthead (lamp dark). About 11 of the 24 bands are 1-2 px hairlines glowing yellow-green `#b9e24a` with blue-white cores, starting and ending at ragged x positions (each shifted 8-42 vw, so every line is cut by the screen edge on one side). About 8 bands are mid-collapse as thick glowing slabs. About 5 are still whole 34 px strips of sage panel with torn left or right edges, carrying slices of the old page text. They sit in an interleaved comb. Faint vertical moire fringes (12% `--p7`) sit in the dark gaps. The new page is only a dim 15% row of 1 px lines.

## Mechanism
`dom`, because the old page must be cut into many pieces that move independently, which a `vt` snapshot cannot do. `prepare(ctx)`: clone the ghost's inner element 24 times (16 below 600 px width), each in a wrapper with `clip-path: inset(top% 0 bottom% 0)` for its band and `transform-origin` on the band centre. Each wrapper also holds two glow children (`--flash`, `--p7`) that cover the band. Also append the tube layer and two grating layers to `body`. Animate in `animate(ctx)` with WAAPI, return `Promise.all(finished)`.
- Per band wrapper (24): `transform` (translateX plus scaleY) and `opacity`, one animation spanning the whole 1000 ms with its own keyframe offsets (hold, slide, collapse, decay); the delay 0-240 ms shifts the slide and collapse offsets. Offsets and delays come from a seeded list (fixed LCG seed) so every run and frame capture is identical.
- Glow `--p7` (24): `opacity` 0 to 1 over the collapse. Glow `--flash` (24): `opacity` 0, 1, 0 across about 110 ms. 72 animations on the bands.
- Outlet (1): `opacity`, `transform` (ringing) and `mask-image` through a registered `@property --lw` (length), with `repeating-linear-gradient(#000 0 var(--lw), transparent var(--lw) 8px)`.
- Tube (1): `opacity`. Gratings (2): `transform` and `opacity`. Lamp (1): a CSS keyframe on `html[data-transit="run"]`.
- About 80 animated elements, plus 24 page clones (about 10k nodes for a typical page). `will-change` is set only inside `html[data-transit]`.
- Fallback: mode `dom` is already the live-DOM path, so `?vt=0` and no-VT browsers see the same transition. If `@property` is missing the mask snaps from 1 px to full at the start of the fill, which still reads as the picture locking.
- Ghost background: `[data-transit-ghost]` is transparent (the gaps must show the tube); the tube layer carries the dark. The outlet gets `position: relative; z-index: 1`; ladder: tube 0, outlet 1, gratings 30, ghost 40, masthead 60. `html[data-transit]` gets `overflow-x: clip` for the ringing.

## Reduced motion
The engine swaps instantly and fades the outlet in over 120 ms. No ghost bands, tube, gratings or lamp drop. The hero trace drift and the status-lamp breathing stop; every trace is drawn static. Hover peeks switch without transition.

## Reuse
Copy `transition.css` and `transition.js`. Needs no extra markup: the tube and gratings are created and removed in JS. Needs an optional `.sync-lamp` element in the persistent header. Set `--crt`, `--p7`, `--flash` and `--panel` on `:root`, give `[data-outlet]` `position: relative; z-index: 1`, keep the header above z-index 60, and set the band count and raster pitch (8 px) in constants at the top of `transition.js`.

## Risks
- 24 clones of a full page are heavy. Phones use 16, and the clones are removed in `cleanup`. If frames drop, reduce to 16 everywhere before touching the design.
- `--lw` is a main-thread paint animation of one element for 520 ms. If it stutters, replace it with a stepped set of 4 mask pitches.
- Flash safety: each band flashes once for about 110 ms in a staggered window, with tiny area, and a transition is never shorter than 1 s apart, so it stays under 3 flashes per second and never red.
- The brief depends on `@property`, `clip-path` and `mask-image` (Chrome and Edge 111+, Safari 16.4+, Firefox 128+).
- Risk of reading as "venetian blinds": the beat order, sideways tearing and phosphor decay are what separate it, so keep delays non-monotone.
