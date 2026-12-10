# Progress — demo-transition

The plan is in the owner's plan file and is summarised here. Work happens on branch `demo-transition`.

| Session | Scope | State |
|---|---|---|
| A | Docs and rules, tooling (`check`, `frames`), engine, theme 00, review | done (2026-12-10) |
| B | 10 briefs (one fresh agent each, run one at a time), then the owner reviews them | next |
| C | Build themes 01–05 | not started |
| D | Build themes 06–10 | not started |
| E | Gallery hub, README theme list, preview regeneration, final review | not started |

## Last stop

Session A is complete.

- **Docs:** `AGENTS.md`, `README.md`, and `docs/` with ENGINE, THEME_GUIDE, DESIGN_PRINCIPLES, THEMES and the two prompts.
- **Root:** `scripts/check_docs.py` now skips `demo-transition`.
- **Engine:** `shared/transit.js` and `hud.css`.
- **Gate:** `scripts/check|frames|verify.mjs`. It covers a blank-frame guard, leftover detection, a fallback frame on the sheet, and lints for `[data-outlet]` selectors and `display=swap`.
- **Theme 00 Scanner** is built. The drawing office is "Brackwater & Pyne", and `npm run verify -- 00` passes.
- **Review:** the fresh review's blocking findings are fixed. These nits were left as they are:
  - the ghost clone loses values typed into forms;
  - Slow-mo is inert while `?rate` is in the URL;
  - `preview.png` is rewritten on every frames run;
  - a reduced-motion check that only watches the outlet.
- **Not run:** a real theme in `mode: 'dom'` (traced by reading only) and Chrome (only Edge was used).

## Next

Session B:

1. For each of themes 01–10, take `docs/prompts/brief.md`, fill in the seed from `docs/THEMES.md`, and send it to a fresh `general-purpose` agent (sonnet). One agent at a time.
2. After each agent, add a registry entry with `status: 'brief'` and run `npm run check -- NN`.
3. Review all 10 briefs for overlap and send the owner a Vietnamese summary table. Stop for approval.
