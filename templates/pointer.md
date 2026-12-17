## Compass — shared orientation

- Before touching an unfamiliar area, orient with {{startHow}}. It routes the task to one capsule and the source that matters; do not read the whole store
- `{{store}}/` is the shared orientation store, read and written by every AI tool on this project: `MAP.md` routes a task, {{#if team}}`state/` says what is actually built (one file per item), `traps/` holds non-obvious failures (one file per symptom){{else}}`STATE.md` says what is actually built, `traps.md` holds non-obvious failures{{/if}}{{#if multi}}
- This repository holds several apps, listed in `{{store}}/README.md`. Find the one a task is in first: each has its own section in `MAP.md`, its own state, plan and specs{{/if}}
- Write back with {{closeHow}}. Most sessions write nothing
- `{{lintCommand}}` lints the store for rot; run it, and fix its errors, before any commit
- Where a note and the code disagree, the code wins, and the note is fixed in the same session
- Never edit a generated Compass file or block; change `compass.config.json` and run `compass sync`
{{#if pointerNote}}- {{pointerNote}}
{{/if}}
