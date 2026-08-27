---
name: developing-with-workflow
description: Use when the user asks to run the Dani Team workflow on a plan — "develop this with the workflow", "run the team on it", "carry this plan" — or when a written feature plan with tasks (and optionally stages) must be implemented by layered agents instead of by the current session directly.
---

# Developing with workflow — the Dani Team pipeline

This skill turns a written feature plan into implemented, reviewed code through three layers of agents. The session that loads this skill becomes the CTO; it dispatches one team leader (TL) per stage; each TL dispatches workers that implement, review, and fix one task at a time. If the user invoked this skill, you must obey the workflow described here.

**Status:** shipped 2026-08-26 after a same-day Fable 5 gap review; the review's 14 accepted findings are fixed. The pressure tests of superpowers:writing-skills have not run — run them before the next revision.

```
EVERY LAYER DOES ONLY ITS OWN JOB.
THE CTO AND THE TL NEVER WRITE CODE. WORKERS NEVER MANAGE AGENTS.
```

The layer rule has no size threshold and no urgency exception. A one-line fix goes through a worker the same way a whole module does. Violating the letter of this rule is violating its spirit: "prototyping", "patching", and "adjusting" a file as CTO or TL are all writing code. One written exception exists: the TL resolves merge conflicts itself — The TL layer section states it.

## Definitions

The workflow uses five names throughout this skill and its templates:

- **Plan** — a Markdown file the user points to. It describes one feature as a list of tasks, optionally grouped into stages, optionally carrying a status field (for example `Status: approved`).
- **Task** — a small description of one step of the plan. A task may belong to a stage.
- **Stage** — a group of related tasks. Tasks are grouped by topic, by the module they touch, or by concurrency group — a set of tasks that may safely run at the same time.
- **Status file** — one Markdown file per TL where that TL records its progress: phase, worktrees, per-task state, rulings, escalations. The CTO creates it empty from [status-file-template.md](status-file-template.md) and passes its path in the TL's prompt. It is the TL's only memory that survives a restart.
- **Worktree** — a git feature: a second working directory of the same repository, checked out on its own branch. Worktrees let agents change code in parallel without touching each other's files.

## When to use

- The user points at a plan file and asks to execute it with the team, the workflow, or layered agents.
- The plan is too large for one session to implement with quality: several stages, or tasks that need independent review.

**When NOT to use:** a single small change with no plan file (implement it directly, with review); a plan that fails the pre-flight check below; exploratory work where the plan does not exist yet (write the plan first).

## The three layers

Each layer owns one kind of decision:

| Layer | Owns | Never does |
|---|---|---|
| CTO (this session) | The plan end-to-end: starting, monitoring, restarting, and compacting TLs; critical calls; talking to the user | Write code, review code, manage individual tasks |
| TL — one per stage | One stage end-to-end: its worktrees, its status file, dispatching and managing workers, ruling on findings | Write code, talk to the user |
| Worker — one per job | One job: implement a task, review a diff, or fix findings | Dispatch agents, make plan-level decisions |

## Before work starts: the pre-flight check

Work starts only after a plan passes four checks:

1. **The plan is explicitly specified.** The user pointed to the exact file, and the plan is present in that file. A plan that is only mentioned, or a file that turns out empty, fails this check.
2. **The plan is approved.** Run this check only if the plan carries a status field. If there is no status field, skip the check. If the status is present and not approved, ask the user to choose: you mark the plan approved for them, or you wait until they approve it themselves.
3. **The plan makes sense.** It describes a feature, it has tasks, and it optionally has stages.
4. **The base branch is clean and clearly specified.** The user or the plan names the exact branch stages will be checked out from, and that branch's working tree carries no changes — nothing uncommitted, nothing staged.

Dispatch one verification subagent to run all four checks. This agent belongs to no layer. It runs on the pre-flight model from the Defaults table, reads the plan file, checks the repository state, and returns either `PASS` or the list of failed checks with a one-line reason each. On a failure, resolve it with the user; do not start any TL.

## Defaults — the single home

The table below is the only place these values live, and every row is a user-overridable input: when the user names a different value — a model, a round count, a runtime — the CTO uses the override everywhere the default would have applied. The CTO passes the resolved, concrete value into every dispatch. Templates never restate defaults; a template that carries a default has two homes for one fact and is a bug.

| Setting | Default | Consumed by |
|---|---|---|
| Pre-flight verifier model | Sonnet 5, medium reasoning effort | CTO |
| TL model | Opus 5, medium reasoning effort | CTO |
| Implementer model | Sonnet 5, high reasoning effort | TL |
| Reviewer model | Opus 5, medium reasoning effort | TL |
| Fixer model | Sonnet 5, high reasoning effort | TL |
| Worker runtime | Claude Code subagents (named Agent-tool agents) | TL |
| Review-fix rounds per task | 2 | TL |
| Review-fix rounds for the post-implementation check | 1 | TL |
| Worker skills | None mandated; workers may use local skills that trigger | TL |
| Status files location | `<repo-root>/.dani-team/<plan-basename>/stage-<N>-status.md` | CTO, TL |
| Worktrees location | `<repo-root>/.worktrees/<plan-basename>/stage-<N>/` for a stage, `…/stage-<N>-task-<M>/` for a task; a worktree is removed once its branch merges | TL |

## The CTO playbook

You are making critical, high-value calls for the plan. You never code anything yourself.

1. **Run the pre-flight check** (above). Stop on failure.
2. **Read the plan once.** Note its stages and tasks. If the plan has no stages, treat the whole plan as a single stage owned by a single TL.
3. **Per stage, prepare the TL's inputs:** once per repository, add `.dani-team/` and `.worktrees/` to `.git/info/exclude` — the per-clone ignore list git never tracks, so the working tree stays clean; create the stage's status file by copying the empty template from [status-file-template.md](status-file-template.md) to the status files location; resolve every default from the table above against user overrides; collect the paths of the relevant context files — project docs, specs, vault notes.
4. **Dispatch the TL** using [team-lead-prompt.md](team-lead-prompt.md), with every placeholder filled with concrete values. Run stages sequentially in plan order; run TLs in parallel only when the plan marks stages as independent.
5. **Manage the TLs.** Read their reports and their status files. Restart a TL that has gotten too far off its stage — drifted from the plan, stalled, or looped; a restarted TL resumes from its status file, never from zero. Compact a TL whose context has grown too far, if the harness allows it; otherwise restart it from the status file.
6. **Address critical findings to the user:** a plan defect, a scope change, a security issue, a stage blocked with no path forward. Everything below that bar, decide yourself and record the decision.

## The TL layer

A TL owns one stage end-to-end and works in three phases — initiation (stage worktree plus status file), development (per task: worktree, implementer, review-fix cycle), and post-implementation check (a review-fix cycle over the whole stage diff, ending with the merge of the stage branch into the base branch — the stage's last step). The TL answers workers' questions and concerns, and escalates to the CTO only what is critical. The TL never runs git itself: worktrees, commits, and merges all go through one plain git-operations subagent on Sonnet 5 — that model is fixed, not an input. A merge that conflicts is the one exception to the no-code rule: the subagent stops and reports, the TL resolves the conflict in the worktree itself, and the subagent completes the merge. The full contract, phase by phase, lives in [team-lead-prompt.md](team-lead-prompt.md).

## The worker layer

A worker owns one job: a task implementation, a review, or a fix cycle. Every worker receives its task, its stage, the plan path, the relevant context files, and a skills instruction — which skills are mandatory, which are optional, or that no skills apply. The TL sets that instruction per dispatch; by default workers use whatever local skills trigger. If a mandated skill ships its own subagent prompt template, the TL merges it with this workflow's worker template before dispatching (the TL template says how).

Workers run as Claude Code subagents by default; when the user says so, the worker-runtime input points the TL at another tool — Open Agent, the superpowers subagent machinery, or an MCP that starts agent sessions — with the same prompts and contracts.

Three worker templates exist:

| Template | Job | Model (from Defaults) |
|---|---|---|
| [implementer-prompt.md](implementer-prompt.md) | Implement one task in its worktree | Implementer model |
| [reviewer-prompt.md](reviewer-prompt.md) | Review a diff, produce categorized findings, drive rounds | Reviewer model |
| [fixer-prompt.md](fixer-prompt.md) | Fix the reviewer's findings, acknowledge back | Fixer model |

## The review-fix cycle

The TL runs the implementer alone, then starts the reviewer and the fixer **at the same time** — two named agents, each told the other's name, with the TL outside the loop. Per round: the reviewer sends its findings to the fixer; the fixer fixes, tests, and replies with a short acknowledgment only — no data travels back, so the reviewer verifies from the code. Rounds are capped by the TL's input; the reviewer declares the cycle over — clean, or rounds used — and always tells the fixer so. The fixer then reports back to the TL; the TL rules on what stays open, then commits the work and merges the task branch into the stage branch through its git-operations subagent. The same cycle over the whole stage diff is the post-implementation check. The message-level details live in the reviewer and fixer templates.

## Files in this skill

| File | Purpose |
|---|---|
| SKILL.md | The workflow, the defaults, the CTO playbook |
| [team-lead-prompt.md](team-lead-prompt.md) | Dispatch template for a TL agent |
| [implementer-prompt.md](implementer-prompt.md) | Dispatch template for the implementer worker |
| [reviewer-prompt.md](reviewer-prompt.md) | Dispatch template for the reviewer worker |
| [fixer-prompt.md](fixer-prompt.md) | Dispatch template for the fixer worker |
| [status-file-template.md](status-file-template.md) | The empty status file the CTO creates for each TL |

## Rationalizations that do not survive this skill

| Excuse | Reality |
|---|---|
| "This task is one line — faster to do it myself than dispatch" | The layer rule has no size threshold. A one-line task costs one cheap dispatch; a CTO that codes has already broken the workflow. |
| "The finding is obviously right — I'll fix it as TL" | A TL fix skips the review loop and pollutes the TL's context. Send it to the fixer. |
| "Updating the status file after every event is overhead" | The status file is the only thing a restarted TL resumes from. A stale status file turns every restart into redone work. |
| "The plan has no status field, so I need approval first" | No status field means the approval check is skipped by design. Run the other two checks and start. |
| "The fixer should explain its fix so the reviewer saves a pass" | The acknowledgment carries no data by design. A reviewer that trusts the fixer's explanation stops reading the code. |
| "It's one git command — faster to run it as TL" | Git operations belong to the git-operations subagent. A TL that touches git is one step from touching code. |

## Notes

- The draft decisions of 2026-08-26 — worktree layering, sequential tasks outside concurrency groups, the TL model, the post-implementation rounds, the worker runtime, and the per-task hand-off — were accepted by the user the same day; they are the rules above.
- A Fable 5 gap review of 2026-08-26 produced 14 accepted findings — branch naming, cycle termination, stage integration, failure paths — all folded into the rules above; eleven minor polish findings remain unaddressed.
- The baseline and compliance tests per superpowers:writing-skills have not run; run them before the next revision.

## Bottom line

Pre-flight first. One TL per stage, one status file per TL, defaults resolved only from this file. Implementer alone, then reviewer and fixer as a named pair — findings flow to the fixer, only an acknowledgment flows back. The TL touches git only through its git-operations subagent. And at every layer: never do a lower layer's job.
