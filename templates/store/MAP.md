---
type: map
status: current
origin: ai-derived
verified: {{today}}
sources: []
---

# Map — what to read for the task in front of you

Find the row that matches your task. Read that capsule. Then read the source files it names. Do not read the other capsules.

Each row carries its capsule's **abstract**, copied verbatim from the capsule's front matter and held identical by the lint, so the map alone says whether a capsule is the right one.

**The left column is the words somebody would actually say**, not module names. If two rows match one spoken task, the rows are wrong. If none does, that is the most useful thing this file can tell you — record it as `missed:` in the trajectory block and fix the map at close. Write every source path in full, from the project root.

{{#if multi}}Each app has its own section below. Find the app first, then the row; a task that spans apps goes in *Across apps*.

## Across apps

{{/if}}| Your task touches… | Capsule | Source to open | Decisions that bind it |
|---|---|---|---|

{{#if multi}}{{mapAppSections}}
{{/if}}## Not covered by a capsule

No capsule exists for these. Go to the source or the document named; write a capsule only when a session shows one is genuinely needed.

| Area | Where | Decisions |
|---|---|---|
