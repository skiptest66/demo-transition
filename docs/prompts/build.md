# Prompt: build round (one theme)

The orchestrator sends the text below the line to a fresh `implementer` agent, one theme at a time, after the owner has approved the brief. Before sending, it replaces every `{{…}}`. It may append up to 5 lines of review notes from the brief review. Back to [AGENTS.md](../../AGENTS.md).

---

Build theme `{{NN}}` of `demo-transition` exactly as its approved brief describes.

Project root: `{{ROOT}}`
Theme folder: `{{ROOT}}/themes/{{DIR}}/`

## Read these first, and nothing else

1. `{{ROOT}}/AGENTS.md`: the hard rules.
2. `{{ROOT}}/themes/{{DIR}}/BRIEF.md`: your spec.
3. `{{ROOT}}/docs/ENGINE.md`: the engine API. Do not read `shared/transit.js` unless something behaves differently from this doc.
4. `{{ROOT}}/docs/THEME_GUIDE.md`: file roles, recipes and the done checklist.
5. `{{ROOT}}/docs/DESIGN_PRINCIPLES.md`: the quality bar.
6. `{{ROOT}}/themes/00-scanner/`: the reference implementation. Copy its structure, not its look.

**Independence rule:** do NOT open any other folder under `themes/`.

## Build

These are the only files you may create or edit:

- `index.html`
- `theme.css`
- `transition.css`
- `transition.js`
- `BRIEF.md`, only to make it match what you built

Do not touch `shared/`, `scripts/`, `themes/registry.js`, docs or other themes.

**If the engine blocks the brief,** stop and report `blocked` with the exact gap.

**Order of work:**

1. The skeleton and four pages, with real content.
2. `theme.css`.
3. The transition: forward, then back.
4. The fallback path.
5. Reduced motion.

**Rules you will be checked on:**

- No `setTimeout` or `setInterval` in `transition.js`.
- The only external resource is Google Fonts (at most 2 families).
- Style page content with classes, not `[data-outlet]` descendant selectors.
- Do not read `scripts/`. "What verify fails on" in `THEME_GUIDE.md` lists every check.
- Do not write probe or benchmark scripts. If you suspect jank or overflow that verify and the sheet do not show, write it in NOTES.

## Verify

1. In `{{ROOT}}`, run `npm run verify -- {{NN}}`. It must pass.
2. Then open ONE image, `{{ROOT}}/test-results/frames/{{DIR}}/sheet.png`.
3. Compare it with the storyboard and the poster frame in the brief. Check the phone frame for overflow.
4. Fix what is off and verify again. Do at most 3 look-and-fix rounds, then stop and list what is still off in NOTES.
5. If verify fails twice for the same reason after a fix, stop and report `failed` with the error.

Do not open the individual frame images. The sheet is enough.

## Report

End with exactly the "Agent report" block from `THEME_GUIDE.md`. `CHANGED` lists each file with its approximate size.
