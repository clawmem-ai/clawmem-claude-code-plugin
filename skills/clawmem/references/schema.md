# ClawMem Memory Schema

This is the Claude Code plugin reference for ClawMem memory issues and wiki
context maps.

## Records

- `type:conversation`: transcript mirror, provenance, audit trail, rebuild input
- `type:memory`: durable distilled memory

Conversation issues are not the normal online recall layer. If a transcript fact
should affect future answers or behavior, write it into a `type:memory` issue.

Wiki pages are context maps, not memory records. They summarize important current
context and cite issue memories with visible refs.

## Labels

Required memory label:

- `type:memory`

Memory issues may also use:

- one `kind:*` label when useful
- sparse `topic:*` labels for stable retrieval anchors

Default useful kinds:

- `kind:fact`
- `kind:preference`
- `kind:convention`
- `kind:decision`
- `kind:task`
- `kind:skill`
- `kind:lesson`
- `kind:profile`
- `kind:insight`

Scope is represented by repo/org/team boundaries, not by `scope:*` labels.
Lifecycle is represented by issue state, not by extra lifecycle labels.

## Body Format

Use GitHub Flavored Markdown:

```markdown
## Memory

The durable fact, preference, decision, task, lesson, profile note, insight, or
skill trigger. Include exact values and boundaries needed for future answers.

## Relations

- Source: #123
- Supersedes: #88

## Notes

Optional caveats or review notes.

<!-- clawmem
schema_version: clawmem/v2
valid_from: 2026-04-24
valid_to:
-->
```

The plugin may include `memory_hash` in hidden metadata for deduplication. Do not
add `memory_id` by default; the GitHub issue number is the durable human-facing
identifier.

## Answerable Text

`## Memory` must contain enough visible detail for future recall and answering
without reopening raw transcript comments.

Preserve:

- subject, fact, scope, condition, trigger, exception, and uncertainty boundary
- exact names, places, organizations, dates, months, years, durations, quantities
- list items, relation targets, causes, stated reasons, and constraints
- event date plus source date or original relative phrase when useful
- supported likely/counterfactual answer shape when the source supports it

Do not generalize away answer-bearing values. If the source says `Sweden`, do
not store only `home country`. If the source lists several hobbies, do not store
only `hobbies`.

## Temporal Semantics

`valid_from` and `valid_to` describe the validity of the memory statement, not
necessarily the event date.

Rules:

- event dates belong in visible `## Memory` text
- convert relative dates only when the source date is known
- preserve the original relative phrase when it may matter for review
- preserve temporal granularity
- do not invent exact dates from vague source timestamps
- use `as of <source_date>` for ongoing states when event timing is not exact
- do not rely on `valid_from` alone to answer event-date questions

## Wiki Context Maps

Issue memory is ground truth. Wiki is a context map.

Wiki pages should:

- summarize the current useful view
- cite issue memories with visible `#123` or `owner/repo#123` references
- preserve enough refs for traceability and recall boosting
- avoid unsupported claims
- avoid copying every memory

Recommended page families:

- `users/{user}`
- `projects/{project}`
- `topics/{topic}`
- `decisions/{area}`
- `workflows/{workflow}`

If wiki conflicts with an open memory issue, trust the issue and update the wiki.
