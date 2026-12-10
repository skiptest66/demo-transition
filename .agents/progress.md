# Progress (updated 2026-12-10)
Goal: a static gallery of page transitions in `demo-transition/`. Theme 00 is the Scanner port; themes 01–10 are original, each designed by its own fresh agent from a seed (motion axis + world).
Plan: sessions A–E. Summary: AGENTS.md → "Workflow for a theme".
Done this session (branch `demo-transition`):
- c500d1b Session B: 10 `BRIEF.md` (one sonnet agent each), registry entries, `docs/THEMES.md` status; `npm run check` passes (11 themes).
- B11 cross-check, owner decisions applied:
  - 07 was redone as "Came" (panes travel on a gyre); the first draft flipped panes in place like 02;
  - 04 now uses Shippori Mincho and safflower #a82a5e instead of Fraunces and brick red;
  - 05 body text is now Libre Caslon Text instead of Newsreader.
- Doc changes:
  - `docs/prompts/brief.md` has a `{{TAKEN}}` slot (fonts, palette families, over-used motion; never concepts);
  - ENGINE.md says the ghost's only child is the outlet clone;
  - THEME_GUIDE allows a transparent ghost when pieces tile the viewport.
- Owner approved brief 07 on 2026-12-10. Status: 01–10 `approved`.
In progress: Session C, starting with 01 Helicoid. It is the simplest `dom` mechanism (9 masked ring clones), so it shakes out engine gaps first.
Next step: build 01–05 with `docs/prompts/build.md`, one fresh implementer each. View each `sheet.png`, then set `status: 'built'`. Fix engine gaps found in 01 before 02.
Waiting on: nothing.
Verify: `cd demo-transition && npm run verify` (needs `npm install` once; uses installed Edge or Chrome). Briefs only: `npm run check`.
Notes:
- All 10 briefs are `dom` mode. Watch at build time:
  - clone count and frame time: 02 has 120 leaves, 07 about 60 clones;
  - flash safety: 08 has blue-white flashes on 24 bands, 07 has bright sky holes.
- Nits left from Session A: ghost clone loses typed form values; Slow-mo is inert while `?rate` is in the URL; `preview.png` is rewritten on every frames run.
- Chrome has not been tried (only Edge). Work one agent at a time (owner's subscription limit).
