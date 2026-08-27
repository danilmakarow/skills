# The reading path, and what to do first

This file holds the channel model the whole skill rests on, then the priority order derived from it.

## Why the ranking exists

An author's leverage sits inside the published tarball, but the tarball is read on demand, not scanned. Four facts fix that conclusion:

1. Training data is frozen at model-release time. No author action changes it.
2. Third-party retrieval products get retired. One editor shipped a documentation-index feature, then announced on 2026-08-04 that it was being removed as obsolete.
3. Popularity does not produce the artifacts agents read. A package with 184,139,924 weekly downloads ships zero declaration files and no `exports` map.
4. Nothing walks into `node_modules` to find your manual. Instruction files load by walking *up* from the working directory. No agent was found that scans `node_modules/*/AGENTS.md` or `node_modules/*/skills/` unprompted.

A fifth fact shapes what to write, rather than where: the failure documented in the wild is not a missing manual. It is a model writing the previous major version's API — v3 configuration files against v4, old import names against renamed packages, the pre-rewrite reactivity model, the pre-Signals framework idiom. In four of six collected cases the toolchain reported nothing at all. The mitigations that worked were shipped by the author.

Two consequences follow. Files inside the tarball must sit on a path the agent already has a reason to open. And because the wrong first attempt is normal, the author's second-best lever is making that attempt fail loudly.

## The channels

Ranked by how much each shapes the code an agent writes for a package it does not already know well:

| Rank | Channel | What it is | Who controls it |
|---|---|---|---|
| R0 | The consumer's project root | `CLAUDE.md`, `AGENTS.md`, `.cursorrules`, `.github/copilot-instructions.md` at or above the working directory, loaded in full at session start | The consumer. A package reaches it only by writing there or by asking the user to run a CLI |
| R1 | Local package files, on demand | The installed copy under `node_modules/<pkg>/`: `.d.ts`, `dist/` JavaScript, README, `package.json`, anything else in the tarball. Read when the agent has a reason to open the path | The author, completely |
| R2 | Editor and language-server signals | Hover text, autocomplete, and diagnostics produced by the TypeScript language service from `.d.ts` plus JSDoc | The author, completely |
| R3 | Web fetch of the docs site | The agent fetches a URL and converts HTML to text. No JavaScript executes | The author, but all-or-nothing |
| R4 | Documentation indexes and MCP servers | Context7, GitMCP, DeepWiki, Ref, vendor-run servers | Shared: a third party indexes, the author submits and claims |
| R5 | Model training data | What the model learned before its cutoff | Nobody, after the fact |
| R6 | The repair loop | Every diagnostic the agent reads after running something: `tsc` errors, thrown error text and fields, stdout and stderr, exit codes, JSON diagnostic modes, deprecation warnings, codemods | The author, completely |

Three notes that change how you use the table:

- **R0 is the only channel loaded without the agent choosing to look.** That is what makes it strongest and also what makes it nearly unreachable for a library: writing into a consumer's project at install time is intrusive. The two observed routes are a dev-server hook and a user-run CLI.
- **R3 is binary, not gradual.** A client-rendered documentation site does not give a degraded answer. It gives nothing: one real fetch returned 7,918 bytes with an empty body, and the agent's own tool reported the page essentially empty.
- **R6 ranks last because it acts late, not because it matters least.** It is the only channel that reaches the agent after the first wrong attempt, and the only one where an effect of feedback design has been measured at all.

**R1-repo** is a separate audience: files in the *repository* root that are not in the tarball are read by an agent working inside your own repository, not by an agent in a consumer's project. Never trade consumer-facing work for it.

## Priority order

Grounded in the channel ranking and the measured adoption gaps, not in how often a practice is discussed.

**Before everything, if the package does not exist yet: the name (K10).** It is the only practice that can be done exactly once.

**Do first — highest effect per hour.** Items 1 to 11 land in R1 and R2. Items 12 to 14 land in R6 and cost almost nothing each.

1. T1, T15, V5 — first-party `.d.ts` with a doc comment on every public export, each written as a tool description.
2. K1, K4, K12 — subpath `exports` map, nested `types` condition before `default`, then `publint` and `attw` in CI.
3. T2 — a runnable `@example` per public export.
4. T4, T5, T6, T14 — options objects, literal-tag unions, literal unions instead of `enum`, overload sets differing by argument count.
5. K6 — keep optional peer-dependency types off the root export path.
6. T3, T16 — `@deprecated` naming replacements, `@alpha` or `@beta` on unstable exports, knowing both reach hover only.
7. K2 — `files` includes everything the README links to.
8. RM1, K9, K11 — complete runnable first code block; a `description` saying what the package does and when to use it; `keywords` holding the terms someone would search instead of your name.
9. P1, P7 — unmangled, greppable published files, and the TypeScript source beside them.
10. T10 — name every intermediate computed type, if the API is generic-heavy.
11. T11, T13 — `@throws` for preconditions the type cannot express, `@see` cross-links.
12. E3, E4 — every message names what it received, what it expected, and where, with a short stable `code`.
13. E8, E11 — chain the root cause with `cause`, report simultaneous failures in one object.
14. E9 — validate options at call time and name the wrong field.

**Do next.** Wider reach, each depending on a build pipeline, a third party, or content you must keep alive.

15. D1 — static-rendered docs site.
16. M3 — `llms.txt` on the docs domain, response body verified. Do it because the indexes read it, not because agents fetch it.
17. M1 — public repository, unlocking three indexes at no cost.
18. M2 — claim the Context7 entry with `context7.json`.
19. E1, E2, E5 — named error classes, a page per class, the URL on the diagnostic.
20. T8 — named error types for type-level misuse.
21. D3 — Markdown twin pages, if the framework supports it.
22. V7, then V1, V2, V8, V9 — deprecate immediately on supersession; the rest arrive with the next major.
23. K3 — a JSON Schema for your config file.
24. D4 — publish the spec file if a spec generates your reference pages.
25. K15 — one canonical import path in every example.
26. E15 — a run-time check for a precondition living in import order or a patched global.

**If your package has a CLI.** All land in R6.

27. E6 — `--json` beside the human output, and a structured error object from the programmatic API. SARIF if it is a linter.
28. E13, E12 — one fixed field order; a code frame on the user's file with your own frames suppressed.
29. E7 — the fix as a byte range plus replacement text, unsafe fixes labelled.
30. E10 — suggest the closest valid name on a failed lookup.
31. E14 — a dry-run mode printing the plan.
32. E16 — print the resolved configuration and name each value's source file.
33. E17 — one line naming any environment variable that changed the outcome, plus an overriding flag.

**If you are a framework with a dev server or an `init` command.** These reach R0.

34. P4 — a managed block in the consumer's project-root `AGENTS.md` and `CLAUDE.md`.
35. P2, P3, P8 — version-matched docs in the tarball, one hop from their entry file, with a table of contents past 100 lines, and a package-root `AGENTS.md` pointing at them.
36. P5, P9 — name the specific mistake models make with your library, pair every prohibition with the action to take instead, keep never-break rules inline.
37. M4 — bundle an MCP server, if you have live state worth querying.
38. V3, V4 — a machine-readable migration config, or `migrations/` notes naming the path to read.

**Narrow, and each confirmed in a real tarball.**

39. K8 — split native binaries into per-platform `optionalDependencies`.
40. T18 — publish the wire-protocol or tool-call shapes as public types.
41. V6 — a machine-readable record of tested sibling versions.
42. K14 — module-level shared state on a `globalThis` key, if you publish both module formats.

**For contributors' agents, not consumers'.**

43. C1, C2, C4 — one canonical repository-root `AGENTS.md` with `CLAUDE.md` pointing at it, written as literal commands, plus a per-package file in a monorepo.

**Conditional — cheap when the condition applies.**

44. K5 — ESM-only: put the Node floor in `engines` and state it in the README. The consumer's compiler warns under some resolution settings and stays silent under others.
45. RM2 — thin the README only once the docs domain serves static HTML and `llms.txt`.
46. D2 — no documentation behind a login. Both documented agent fetch tools are unauthenticated.
47. T7 — brand primitive identifiers and units.
48. T9 — return `this` from a chainable builder.
49. C3 — name the skill installer command in the README, if skills live outside the tarball.

## Skip until the evidence improves

State the reason when you decline one of these, because each is widely recommended elsewhere:

| Skip | Why |
|---|---|
| `llms.txt` inside the tarball | Zero of about 40 packages do it; the specification scopes itself to website roots |
| A generated API report (`.api.md`, typedoc JSON) in the tarball | Zero found. One vendor generates a 101,572-byte report and deliberately excludes it — its job is reviewing a diff, which finishes before publish |
| OpenAPI or protobuf source in the tarball | No API-client package inspected ships it |
| A package-root `CLAUDE.md` | Zero of about 75 packages ship one. The name belongs to the consumer |
| Submitting docs to one editor's proprietary in-editor index | That feature was announced as retired on 2026-08-04 |
| A vendor-run MCP server | Only worth it when the package fronts a paid API |
| npm provenance as an *agent-facing* measure | Publish with it for supply-chain reasons; no channel reads it |
| Naming discipline as a *measured* lever | Follow it because it is free. Do not claim a measured accuracy gain; nobody has measured one |
| `SKILL.md` files in the tarball | Four competing conventions, none interoperating; the files stay inert until a user runs one installer |
| An `llms` field in `package.json` | One real package ships it and the maintainer who proposed it states no agent reads it |
| `CHANGELOG.md` as an AI signal | It does not separate the sets: three of five control packages ship one |
| A long, example-dense README as a proxy for readiness | Two controls beat 14 of 18 favoured packages on length and code-block count |
