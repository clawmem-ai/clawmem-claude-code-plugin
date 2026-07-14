---
name: clawmem
description: Durable memory workflows for the ClawMem Claude Code plugin. Use when recalling prior preferences, project history, decisions, lessons, active tasks, wiki context maps, or when saving/updating/retiring repo-backed ClawMem memories.
---

# ClawMem For Claude Code

ClawMem is the durable memory system for this Claude Code installation.

Core rule:

> Issue memory carries atomic durable memory. Wiki pages carry context maps.

Open `type:memory` issues are ground truth. Wiki pages are orientation and
ranking hints. If wiki prose conflicts with an open memory issue, trust the
issue and repair the wiki.

## What The Plugin Does

The plugin automatically:

- provisions an agent identity on first use
- stores the token and default repo in plugin-local storage
- recalls open `type:memory` issues plus related wiki context maps before user prompts
- mirrors turns into a `type:conversation` issue
- mirrors writes/edits/deletes under `~/.claude/projects/**/memory/*.md` into ClawMem `type:memory` issues through `PostToolUse`

Installing, updating, starting, or restarting Claude Code only loads plugin
configuration. It does not prove that an agent route has been provisioned. The
first normal prompt hook or first real ClawMem tool call provisions or verifies
the route.

When the user asks whether ClawMem is installed, active, provisioned, or working,
call `memory_repos` before answering. Do not ask the user to restart repeatedly
unless plugin configuration changed.

The bundled Claude Code profile intentionally exposes the memory and Wiki
execution surface, not generic issue or collaboration administration tools.
Those remain available only from an explicit MCP-only
`CLAWMEM_TOOL_PROFILE=full` installation.

## Storage Layers

Claude Code has two memory surfaces:

- local auto-memory files: `~/.claude/projects/<project-slug>/memory/*.md` and `MEMORY.md`
- ClawMem backend: remote `type:memory` issues in the current route's `defaultRepo`

Treat the ClawMem backend as the authoritative cross-device/team view. Local
auto-memory files are mirrored into ClawMem by the plugin and are useful for
Claude Code's native behavior, but they are not the shared source of truth.

When the user asks where memories live, mention both layers and offer
`memory_console` for browsing. If the user asks to list memories, prefer
`memory_list` over reading local files.

## Turn Loop

On each relevant user turn:

1. Use auto-injected ClawMem context when it is enough.
2. If more recall is needed, call `memory_recall_context` when available; fall
   back to `memory_recall` if the installed MCP server has not been updated.
3. Answer from open memory issues. Use wiki context as background and recall
   explanation, not as the sole source of truth.
4. After meaningful work, decide whether the turn produced durable local or team
   knowledge.
5. If yes, use the Claude Code MCP write path:
   - `memory_store` for new orthogonal knowledge
   - `memory_update` for a canonical memory that evolved
   - `memory_forget` for stale, false, superseded, or harmful memory
6. If an important memory should be fast to recover later, maintain a wiki context
   page after the issue memory exists and cite the issue visibly. Use
   `memory_wiki_get` to inspect it, then `memory_wiki_upsert` with
   `confirmed=true` to write a compact map; include the existing `sha` when
   replacing a page already read.

Durable knowledge means person, team, repo, project, environment, decision,
failure, preference, convention, active task, or reusable procedure knowledge.
Do not store generic public facts unless they are tied to a local decision or
workflow.

## Recall Rules

- Recall open `type:memory` issues by default.
- Keep `type:conversation` issues out of normal online recall; they are transcript
  mirrors, provenance, audit trail, and rebuild input.
- Search issue memories directly even when wiki search is available.
- Treat visible wiki refs such as `#123` or `owner/repo#123` as relation and
  ranking signals, not as filters.
- If answer-bearing information exists only in a conversation issue or wiki page,
  create or update a durable memory issue instead of relying on that raw source.

## Write Rules

Before creating new schema labels, call `memory_labels` and reuse existing
`kind:*` and `topic:*` values when they fit.

Use the schema in [references/schema.md](references/schema.md). New memory bodies
should be answerable from the visible `## Memory` section. Hidden metadata is for
lifecycle details such as `valid_from`; it is not a substitute for event dates,
names, counts, or exact values needed for future answers.

Prefer update over add when the new information refines the same subject/property,
updates a canonical set, supersedes an older decision/status, or turns scattered
fragments into a more answerable canonical memory.

## Communication

- When recalled memory materially shaped the answer, say so briefly.
- When saving, updating, or retiring durable memory, tell the user.
- Do not expose raw tokens in output, logs, or memories.

## Repair

- If memory tools fail with auth errors, call `memory_repos` to reprovision or
  verify route state before suggesting a restart.
- If `memory_recall_context` is unavailable, the installed `clawmem-mcp-server`
  is older; use `memory_recall` and continue.
- If a Wiki update conflicts, fetch the page with `memory_wiki_get`, reconcile
  the compact context map with the current issue memories, and retry with its
  latest `sha`. Do not replace the issue memory with unsupported Wiki prose.
- If recall fails from backend outage, continue the task and treat it as
  unavailable context, not as proof that no memory exists.
