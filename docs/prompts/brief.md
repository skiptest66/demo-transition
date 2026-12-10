# Prompt: concept round (one theme)

The orchestrator sends the text below the line to a fresh `general-purpose` agent (model sonnet), one theme at a time. Before sending, it replaces every `{{…}}` with the values from [THEMES.md](../THEMES.md). `{{TAKEN}}` lists only the fonts, palette families and over-used motion patterns that earlier briefs already use, never their concepts, so the agent can stay clear of them without seeing sibling themes. Back to [AGENTS.md](../../AGENTS.md).

---

You are designing ONE theme for `demo-transition`, a static gallery of page transitions. Each theme is a four-page website whose whole look is built around one signature transition. Your job in this round is the design only: write `BRIEF.md`. Do not write any code.

Project root: `{{ROOT}}`

## Your seed (fixed, do not change it)

- Theme number and folder: `{{NN}}`, `themes/{{DIR}}/`
- Motion axis, the geometry the transition must be built on: {{AXIS}}
- World, the material culture everything comes from: {{WORLD}}
- Not this, the obvious version that does NOT meet the seed: {{NOT}}

Everything else is yours to invent:

- the theme's name;
- the fictional brand or institution and its content;
- the palette and type;
- the four page layouts;
- the exact choreography of the transition, including how it runs backwards.

Aim for something nobody has seen on the web before, yet that feels inevitable for this world.

Already used by other themes, so do not use them: {{TAKEN}}

## Read these, in this order, and nothing else

1. `{{ROOT}}/AGENTS.md`: the hard rules.
2. `{{ROOT}}/docs/DESIGN_PRINCIPLES.md`: the bar your design must clear.
3. `{{ROOT}}/docs/THEME_GUIDE.md`: the BRIEF template, modes and the done checklist.
4. `{{ROOT}}/docs/ENGINE.md`: what the engine gives you (`ctx`, the `vt` and `dom` modes, ghost, origin, direction). Read it so your mechanism is buildable.
5. `{{ROOT}}/themes/00-scanner/BRIEF.md`: an example of the format and depth. Do not borrow its look or its idea.

**Independence rule:** do NOT open any other folder under `themes/`, and do not search the repo for other themes. Your theme must be thought up on its own.

## Write

Create `{{ROOT}}/themes/{{DIR}}/BRIEF.md`:

- Use exactly the template headings from `THEME_GUIDE.md`.
- Keep it under 150 lines.
- Be concrete:
  - hex colours;
  - named Google Fonts;
  - percentages and milliseconds in the storyboard;
  - piece counts and the properties that animate.
- Describe the 50% poster frame so someone could draw it.
- Check the mechanism against the engine. If it needs something the engine does not offer, redesign it. Do not plan to change the engine.

Do not create any other file.

## Verify

Run `npm run check -- {{NN}}` in `{{ROOT}}`. It needs `npm install` to have been run once.

- If it reports a missing heading, fix it and run it again.
- If your theme is not in the registry yet, the check may skip it. In that case say so in NOTES.

## Report

End with exactly the "Agent report" block from `THEME_GUIDE.md`. In this round:

- `MODE` is the mode you plan.
- `CHANGED` lists only `BRIEF.md`.
