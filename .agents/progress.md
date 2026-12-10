# Progress (updated 2026-12-10)
Goal: a static gallery of page transitions in `demo-transition/`. Theme 00 is the Scanner port; themes 01–10 are original, each designed by its own fresh agent from a seed (motion axis + world).
Plan: sessions A–E. Summary: AGENTS.md → "Workflow for a theme".
Done (branch `demo-transition`):
- Session A (e468a10): docs, engine `shared/transit.js` + `hud.css`, `scripts/check|frames|verify.mjs`, theme 00 Scanner.
- Session B ("Add theme briefs"): 10 briefs, one sonnet agent each; registry + `docs/THEMES.md` filled; `npm run check` passes (11 themes).
  - B11 cross-check with the owner's decisions applied:
    - 07 redone as "Came" (panes travel on a gyre), because the first draft flipped panes in place like 02;
    - 04 now uses Shippori Mincho and safflower #a82a5e instead of Fraunces and brick red;
    - 05 body text is now Libre Caslon Text instead of Newsreader.
  - `docs/prompts/brief.md` has a `{{TAKEN}}` slot (fonts, palette families, over-used motion; never concepts).
  - ENGINE.md states the ghost's only child is the outlet clone; THEME_GUIDE allows a transparent ghost when pieces tile the viewport.
- Status: 01–06 and 08–10 `approved`; 07 `brief` (the redo is waiting for the owner's look).
In progress: none.
Next step: owner approves 07 (set `status: 'approved'` in registry + THEMES.md). Then Session C: build themes 01–05 with `docs/prompts/build.md`, one fresh agent each. Build one `dom` theme first: no real theme has run in `dom` mode yet, so fix engine gaps before the rest.
Waiting on: the owner's approval of brief 07.
Verify: `cd demo-transition && npm run verify` (needs `npm install` once; uses installed Edge or Chrome).
Notes:
- All 10 briefs are `dom` mode. Watch at build time:
  - clone count and frame time: 02 has 120 leaves, 07 about 60 clones;
  - flash safety: 08 has blue-white flashes on 24 bands, 07 bright sky holes.
- Nits left from Session A: ghost clone loses typed form values; Slow-mo is inert while `?rate` is in the URL; `preview.png` is rewritten on every frames run.
- Chrome has not been tried (only Edge). Work one agent at a time (owner's subscription limit).
