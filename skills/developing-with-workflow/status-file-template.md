# Status file template

The CTO copies the fenced content below into `<repo-root>/.dani-team/<plan-basename>/stage-<N>-status.md` (git-ignored) before dispatching the TL, and passes the path in the TL's prompt. The TL owns the file from then on and updates it after every event: a phase change, a dispatch, a report, a review round, a ruling, a merge. The file is the TL's only memory that survives a restart.

```markdown
# Stage status — <plan basename> / stage <N>

## Identity

- Plan: <path>
- Stage: <N> — <name>
- TL agent: <name>
- Started: <YYYY-MM-DD>

## Phase

not-started

<!-- one of: not-started | initiation | development | post-implementation-check | complete -->

## Hand-off plan

<!-- Written once, while the phase is not-started: one line per task — the task and how it will be handed off. -->

## Worktrees

| Scope | Directory | Branch | State |
|---|---|---|---|
| stage | | | |

## Tasks

| # | Task | Workers | Status | Rounds used | Commits | Notes |
|---|---|---|---|---|---|---|
| | | | | | | |

<!-- Status: pending | implementing | reviewing | merged | blocked -->

## Rulings and concerns

| When | Raised by | What | Ruling |
|---|---|---|---|
| | | | |

## Escalations to the CTO

| When | What | Outcome |
|---|---|---|
| | | |

## Post-implementation check

- Rounds used:
- Open findings:

## Handoff notes

<!-- What a restarted TL or the CTO must know that the tables above do not carry. -->
```
