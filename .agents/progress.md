# Progress (updated 2026-12-11)
Goal: a static gallery of page transitions in `demo-transition/`: theme 00 is the Scanner port, themes 01–10 are original, each built by its own fresh agent from an approved brief.
Plan: sessions A–E. Summary: AGENTS.md → "Workflow for a theme".
Done this session (branch `demo-transition`):
- 3bc4eaa: the owner approved brief 07 "Came".
- 70d14d8: 01 Helicoid built. `scripts/frames.mjs` now picks sheet frames by elapsed time, not by index, because screenshots take ~5x longer while many layers animate.
- fff3e19, c425b44, 43fbab8, 1a4cf27, 1a97b51, 03bea2d: 02 Concourse, 03 Valley Fold, 04 Gel-Git, 05 Distribution, 06 Third Pull and 07 Came built.
- For each theme, `npm run verify -- NN` passed and the orchestrator viewed `sheet.png`. No engine gaps were found in `dom` mode.
- The owner chose to stop after 07; 08–10 come later.
- 2026-12-11: 08 Relock built (one implementer, ~129k tokens, 9 min); verify re-run by the orchestrator, sheet viewed.
- 2026-12-11 process review. Build agents 01–08 average 670 s: ~56% design + writing index.html before the first Write, ~13% writing the other files, ~31% test/fix/report. Waste: ad-hoc probe scripts (02 +9 min, 07 +2.5 min), reading `scripts/` (7 of 8 agents), the orchestrator rerunning verify. Changes: frames.mjs fails on 390 px horizontal overflow (first and target page); THEME_GUIDE lists "What verify fails on"; build.md forbids reading `scripts/` and writing probes; AGENTS.md Record step reruns verify only if code is newer than preview.png.
- Full `npm run verify` 2026-12-11 (5 min 40 s): 01–08 PASS; 00 FAIL "mobile: first page 41 px wider than 390", a real transient: the `.stamp` entrance uses `scale(1.6)` (theme.css:238) for ~0.9 s. Fix in Session E (e.g. `overflow-x: clip` on `.stamps`).
- 09 Selvedge built under the new workflow: 515 s (vs 670 s average), 120k tokens, 17 tool calls, 1 verify run, no `scripts/` reads, no probes. Orchestrator skipped the verify rerun (no code newer than preview.png) and ran check only.
- 10 Baukasten built: 695 s, 139k tokens, 14 tool calls, 2 verify runs (the 2nd after a BRIEF edit), no `scripts/` reads, no probes. Check only on record; sheet viewed.
- Status: 00–10 all `built`.
In progress: none.
Next step: Session E (hub and polish). Start with the Session E notes below, then a full `npm run verify`. Send `docs/prompts/build.md` to one fresh `implementer` (effort high) with the review notes below, view `sheet.png`, set `status: 'built'` in `themes/registry.js` and `docs/THEMES.md`, and commit. Compare its time and tokens with the review table. Then do 10 the same way, then Session E (hub and polish).
Waiting on: nothing.
Verify: `cd demo-transition && npm run verify -- NN` for one theme, or `npm run verify` for all of them. Briefs only: `npm run check`.
Review notes to append to every build prompt (up to 5 lines):
- If the brief contradicts itself, follow its 50% poster frame and update BRIEF.md.
- Record engine gaps in NOTES.
- Set `playbackRate = ctx.rate` on animations created paused, and remove the rig in cleanup.
- The sheet's mobile frame uses `Transit.go()` with no click, so it gets the default origin.
- Prune heavy clones with `content-visibility: hidden` plus their measured size.
- 08: 24 band clones (16 below 600 px); each band flashes once for about 110 ms, so check flash safety; keep delays non-monotone so it does not read as blinds.
- 09: 20 clones; round `--cw` and `--rh` to whole pixels to avoid seams.
- 10: 28 block clones; drop ambient animations in the clones.
Notes and nits for Session E:
- 06: pink display text over yellow overprints at about 2.9:1, under 3:1.
- 10: the 80% frame shows doubled text while the clones settle (0.5 px overlaps); the back path (gravity left) and the handover seam have not been checked by eye.
- 09: the `.wv-shade` thread mesh is dense at the poster frame; lower the `--weave-shade` alpha if it looks busy.
- 08: flash safety checked by design only (each band flashes once ~110 ms, never red); the 40% frame swings large areas dark→lime→dark once per transition. 16-band timing at 390 px seen only in the sheet frame.
- 07: mid-transition the phone shows about 80% pale sky, one pulse per transition. 01 and 07 clones restart ambient loops.
- A sheet frame can rarely land late after one slow screenshot (seen once on 04 mobile). Rerun verify before blaming the theme.
- Google Fonts are sometimes offline during verify, so sheets show the fallback fonts.
- Only Edge headless has been tried, not Chrome or a real GPU.
- Each build agent costs about 125–175k tokens and 8–18 min. Run one agent at a time (the owner's subscription limit).
