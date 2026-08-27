---
name: making-packages-ai-readable
description: Use when an npm or TypeScript package has to be consumable by AI coding agents — publishing a new package, auditing an existing one, or answering "agents keep calling my library wrong". Also when choosing a package name, writing JSDoc for a public API, designing error text and error codes, planning a breaking major version, or deciding whether llms.txt, AGENTS.md, or a bundled MCP server is worth shipping.
---

# Making npm packages agent-readable

## Overview

An AI coding agent learns your package through seven channels, and they are not equal. This skill ranks them, then names what to put in each one.

Tiers used throughout: **CONFIRMED** (observed in a real published artifact or primary documentation), **REASONED** (follows from a confirmed mechanism), **SPECULATIVE** (plausible, no reader found yet). The base is a ten-report study of tarballs, live registry reads, fetched docs sites, and reproduced compiler output, holding 83 practices: `/Users/danil/personal-projects/ai-native-npm-research/BEST-PRACTICES.md`.

```
EVERY RECOMMENDATION NAMES THE CHANNEL IT LANDS IN.
```

A change to a file nothing reads is not an improvement. Naming the channel is what separates a real fix from a plausible one, and it is the step both baseline tests skipped.

## When to use

- Publishing a package whose callers will be agents as often as humans.
- An agent writes the wrong API against your library, or the previous major version's API.
- Someone proposes `llms.txt`, `AGENTS.md`, a `skills/` directory, or an MCP server, and you need to know which of those the evidence supports.
- Choosing a package name — the one decision you make exactly once.
- Reviewing a public API's types, error text, or a breaking major version.

**Not for:** private packages with a single known consumer and no discovery concern, where only the type surface and the error surface still apply. Not for choosing a documentation *tool*.

## The seven channels, ranked

Read `references/reading-path.md` before recommending anything. The short form:

| Rank | Channel | Who controls it |
|---|---|---|
| R0 | The consumer's project root — `CLAUDE.md`, `AGENTS.md`, loaded at session start | The consumer; a package reaches it only by writing there |
| R1 | Local package files, on demand — `node_modules/<pkg>/`: `.d.ts`, `dist/`, README, `package.json` | The author, completely |
| R2 | Editor and language-server signals — hover, autocomplete, diagnostics from `.d.ts` plus JSDoc | The author, completely |
| R3 | Web fetch of the docs site — HTML to text, no JavaScript executed | The author, all-or-nothing |
| R4 | Documentation indexes — Context7, GitMCP, DeepWiki | Shared: a third party indexes, you submit and claim |
| R5 | Model training data | Nobody, after the fact |
| R6 | The repair loop — `tsc` errors, thrown error text, CLI output, exit codes, codemods | The author, completely |

R1, R2, and R6 are the channels you own outright. Spend there first.

## Two paths

### Path A — auditing an existing package

Run these five steps in order. Do not start by reading the source.

1. **Run the checker.** `node <skill>/scripts/audit-package.mjs <package-dir>` reports the mechanical findings — packaging fields, JSDoc density, README links that leave the tarball, missing `keywords`, an unstated Node floor. Verified findings beat judged ones, so take these first.
2. **Walk the six surfaces in this fixed order**, using `references/practices.md`: the type surface (T), `package.json` (K), the README (RM), other tarball contents (P), the error surface (E), then the docs site and retrieval layer (D, M). Versioning (V) applies whenever a breaking change is in scope.
3. **Read the type surface as an agent would.** Open the emitted `.d.ts` and answer: does every exported symbol carry a doc comment; is there a runnable `@example`; do the type names say what they hold; does one operation have three aliases; would a wrong call produce a short compiler error or 200 lines.
4. **Reproduce one wrong call.** Write the mistake an agent would make, compile it, and read the real output. The error text is the only documentation delivered at the moment the agent is wrong.
5. **Report in this table.** Copy the header exactly — every column is required, and the Channel column is the one that gets dropped:

```markdown
| # | Finding | Surface | Channel | Practice | Fix | Cost |
|---|---------|---------|---------|----------|-----|------|
```

Rank rows by channel first (R1, R2, R6 above R3, R4), then by cost. Add the tier in the Practice cell whenever it is not CONFIRMED, as `T17 (SPECULATIVE)`.

A code bug that makes the documented example wrong belongs in the report and ranks high — it lands in R1. What does not belong is a general code review; the request is about the channels, not the implementation.

### Path B — building a new package

Decisions in the order they become expensive to change:

1. **The name (K10), before the first publish.** Check the string against PyPI, crates.io, and Maven, because a model trained on both applies the other ecosystem's API shape. Claim the adjacent names in your own family. This is the only item on this list that cannot be redone later.
2. **The type surface (T1, T15, V5, T2).** First-party `.d.ts`, a doc comment on every public export written as a tool description — what it does, when to use it, when not to — and a runnable `@example`.
3. **Packaging (K1, K4, K12).** A subpath `exports` map, a nested `types` condition before `default` in each block, then `publint` and `attw` in CI. Every mistake here is silent at publish time.
4. **The README's first code block (RM1).** Complete and runnable as pasted, imports included, before any feature list or badge row.
5. **`description` and `keywords` (K9, K11).** Two of the four fields npm's relevance search matches.
6. **The error surface (E3, E4, E1, E9).** Name the rejected value and the accepted ones, attach a stable `code`, export a class per failure mode, validate options at call time.
7. **Then, and only then, the outward channels (D1, M1, M3, M2).** Static-rendered docs, a public repository, `llms.txt` on the docs domain with its response body verified, a claimed Context7 entry.

`references/practices.md` holds all 83 with tiers. `references/reading-path.md` holds the full priority tiers, including what to skip.

## Two corrections to make before you research this topic

Web search on this subject returns the same blog consensus, and a baseline test showed an agent adopting it confidently and getting it wrong. These two claims are the ones that matter:

| Claim in circulation | What was measured |
|---|---|
| "Coding agents fetch `llms.txt` directly" | Across 137,210 domains with real traffic, 97% of published `llms.txt` files received zero requests in May 2026. A `Claude-Code` user agent does appear in the few requests that arrived, so it happens — rarely, and never as unprompted discovery. Serve the file because the indexes read it (R4), not because agents poll it |
| "Add `AGENTS.md` and Claude Code reads it" | Claude Code's documentation states it reads `CLAUDE.md`, **not** `AGENTS.md`. Ship one canonical `AGENTS.md` and make `CLAUDE.md` point at it |

Seven more corrections, every quotable number with its provenance, and the figures to refuse: `references/evidence.md`. Read it before quoting any statistic on this topic.

## Quick reference

The highest-effect items, all landing in channels you own outright:

| Do this | Practice |
|---|---|
| Doc comment on every public export, written as a tool description | T1, T15 |
| Runnable `@example` per export | T2 |
| Subpath `exports` map with nested `types`, checked by `publint` and `attw` | K1, K4, K12 |
| Options object once a function needs three inputs | T4 |
| Literal tag property on a result union; literal unions instead of `enum` | T5, T6 |
| Keep optional peer-dependency types off the root export | K6 |
| `files` includes everything the README links to | K2 |
| Complete runnable first code block, imports included | RM1 |
| Error names the rejected value and the accepted set, and carries a stable `code` | E3, E4 |
| `npm deprecate` naming the replacement, the moment anything is superseded | V7 |

Every item above is CONFIRMED. All 83 practices with their tiers: `references/practices.md`.

## Common mistakes

- **Auditing the implementation instead of the channels.** A baseline test produced a competent bug review that never mentioned the `exports` map, `keywords`, the Node floor, or error codes. Walk the six surfaces.
- **Ranking by how much the practice is discussed.** `llms.txt` and `AGENTS.md` dominate the writing on this topic and rank below the type surface on the measured evidence.
- **Quoting a number without its provenance.** Several figures circulating here trace to vendor self-measurement, SEO aggregators, or research that does not exist. `references/evidence.md` marks each one.
- **Presenting a SPECULATIVE practice as settled.** Say the tier. `K7`, `K13`, and `T17` are real artifacts with no confirmed reader.
- **Writing a manual into a path nothing opens.** No agent was found that scans `node_modules/*/AGENTS.md` unprompted. Reaching R0 needs a dev-server hook or a user-run CLI.
- **Treating "it type-checks" as "the agent will get it right".** Misuse that produces no error teaches nothing, and the same mistake returns in every generation.

## Verify before claiming the package is ready

Do not report a package agent-ready on inspection alone. Install it into a scratch project, give a fresh agent one task against it, and read what it writes. That test is the only one that exercises R1, R2, and R6 together.

## Bottom line

Rank by channel, then by cost. Spend on the type surface, the packaging fields, and the error text, because those are the channels you own outright. Name the channel for every recommendation, and state the tier whenever it is not CONFIRMED.
