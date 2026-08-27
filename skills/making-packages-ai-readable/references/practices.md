# The 83 practices

Every practice carries its evidence tier: **CONFIRMED** means observed in a real published artifact or in primary documentation; **REASONED** means it follows from a confirmed mechanism without being observed directly; **SPECULATIVE** means plausible with no evidence of a reader yet. State the tier whenever it is not CONFIRMED.

Per-practice evidence, sources, and costs live in `/Users/danil/personal-projects/ai-native-npm-research/BEST-PRACTICES.md` under the same identifiers.

## T — the type surface (`.d.ts` and JSDoc)

The declaration file is often the only thing an agent reads about your package, because it sits in `node_modules` where the agent greps. Treat it as the manual.

| ID | Practice | Tier | Channel |
|---|---|---|---|
| T1 | Ship first-party `.d.ts` with a doc comment on every public export | CONFIRMED | R1, R2 |
| T2 | Put a runnable `@example` in the JSDoc of every public export | CONFIRMED | R1, R2 |
| T3 | Tag every deprecated export `@deprecated` and name the replacement in the message | CONFIRMED | R2 only |
| T4 | Collapse three or more parameters into one named options object | CONFIRMED | R1, R2 |
| T5 | Discriminate unions with a literal tag property, not a type-guard method | REASONED | R1, R2 |
| T6 | Use string literal unions or `as const` objects, not `enum` | CONFIRMED | R6, R1, R2 |
| T7 | Brand primitive types so the checker catches ID and unit confusion | CONFIRMED | R1, R2, R6 |
| T8 | Encode a misuse as a named error type instead of a generic assignability failure | CONFIRMED | R6 |
| T9 | Return `this` from chainable builders so the hover type stays flat | CONFIRMED | R2 |
| T10 | Wrap every intermediate computed type in a small named generic | CONFIRMED | R2, R6 |
| T11 | Document preconditions the type cannot express, with `@throws` | CONFIRMED | R1, R2 |
| T12 | Use one verb per operation family across the whole public surface | REASONED | R1, R5 |
| T13 | Cross-link related exports with `@see` inside the declaration file | REASONED | R1, R2 |
| T14 | Keep an overload set distinguishable by argument count | REASONED | R6 |
| T15 | Write each doc comment as a tool description: what it does, when to use it, when not to | CONFIRMED | R1, R2 |
| T16 | Mark an unstable export with a stability tag (`@alpha`, `@beta`) | CONFIRMED | R1, R2 |
| T17 | Do not publish several overlapping exports doing nearly the same thing | SPECULATIVE | R1, R2, R5 |
| T18 | If the package fronts a subprocess or wire protocol, publish that protocol's shapes as public types | CONFIRMED | R1, R2 |

Three limits worth knowing before you rely on this group:

- **T3 reaches hover and nothing else.** `tsc --noEmit` exits 0 on code calling a `@deprecated` member. This was reproduced twice, and TypeScript declined the feature request. An agent whose feedback loop is the compiler never learns. Pair T3 with V1 or V7.
- **T17 applies to a tool list, not automatically to a package.** One package publishes 741 subpaths with overlapping variants and agents use it correctly. Apply T17 to exports that genuinely duplicate each other, and never as an argument against a granular `exports` map.
- **T10 trades against compile time.** Two large ORMs inline their intermediate types deliberately. The trade is agent legibility against type-checker speed.

## K — `package.json` and packaging

| ID | Practice | Tier | Channel |
|---|---|---|---|
| K1 | Declare a subpath `exports` map, one entry per real capability | CONFIRMED | R1 |
| K2 | Make the `files` allowlist include everything the shipped README links to | CONFIRMED | R1 |
| K3 | Ship a JSON Schema for your own config-file format | CONFIRMED | R1 |
| K4 | Nest a `types` condition inside each module condition of the `exports` map | CONFIRMED | R1, R2 |
| K5 | Publishing ESM-only: state the Node floor in `engines` and in the README | CONFIRMED | R6, conditionally |
| K6 | Keep optional peer-dependency type surface off the root export path | CONFIRMED | R6 |
| K7 | Publish with npm provenance if you already publish from CI | SPECULATIVE | none |
| K8 | Shipping a native binary: split it into per-platform `optionalDependencies`, keep the main package thin | CONFIRMED | R1 |
| K9 | Write `description` in third person, stating what the package does and when to use it | REASONED | R1, registry search |
| K10 | Choose a name no other ecosystem owns, and keep your family's naming consistent | CONFIRMED | R5, R1 |
| K11 | Fill `keywords` with the terms someone would search instead of your name | CONFIRMED | registry search |
| K12 | Run `publint` and `attw` in CI so packaging claims are checked, not assumed | REASONED | none directly |
| K13 | Add an `llms` field pointing at your `llms.txt` | SPECULATIVE | none |
| K14 | Publishing both module formats: route module-level shared state through a `globalThis` key | CONFIRMED | R6, partly silent |
| K15 | Name one canonical import path in the first example | CONFIRMED | R1, R5 |

Notes that change how these land:

- **K6 decides whether the agent can read its own error.** Two real mistakes in one query produced 262 lines of `tsc` output, 260 of them about uninstalled optional drivers. With `skipLibCheck` on, the same file gives 4 lines. Your peer-dependency hygiene controls whether the feedback is legible.
- **K12 is what makes K1, K2, K4, and K5 true.** Every mistake in those four is silent at publish time and surfaces as a broken import in someone else's project.
- **K10 is the only one-time decision.** A squatted adjacent name cannot be reclaimed. Models invent plausible names at a measured rate and reproduce the same invented name across runs, so claim the blends of your own name once.
- **K15 pairs with K1.** K1 gives every capability an importable path; K15 picks which of those paths you demonstrate.

## RM — the README

| ID | Practice | Tier | Channel |
|---|---|---|---|
| RM1 | Make the first code block complete and runnable as pasted, imports included | CONFIRMED | R1, R5 |
| RM2 | Keep the README short and push depth into `docs/` and an `AGENTS.md` — only if those exist | CONFIRMED | R1, R3, R4 |

Two first-party projects shipped README examples missing their own imports, both filed and fixed. Extract every fenced block in CI and run it, so an incomplete example blocks the merge.

## P — other tarball contents

| ID | Practice | Tier | Channel |
|---|---|---|---|
| P1 | Keep exported names literally greppable in the published files | REASONED | R1 |
| P2 | Ship the version-matched docs tree inside the tarball | CONFIRMED | R1 |
| P3 | Ship a package-root `AGENTS.md` that contradicts the model's memory and points at the shipped docs | CONFIRMED | R1, on demand |
| P4 | Put the pointer where the agent actually loads it: the consumer's project root | CONFIRMED | R0 |
| P5 | Name the exact mistake the model makes, in the file that gets loaded | CONFIRMED | R0 or R1 |
| P6 | Ship `SKILL.md` files in the tarball, listed in `files` | CONFIRMED | R1, inert |
| P7 | Ship the TypeScript source next to the compiled output | CONFIRMED | R1 |
| P8 | Keep shipped documentation one hop from its entry point; table of contents past 100 lines | CONFIRMED | R1 |
| P9 | Put never-break rules inline; replace everything else with instructions for looking it up | CONFIRMED | R0 or R1 |

P2 is the one place version skew cannot happen: docs shipped in the tarball match the installed version exactly. One framework ships 4.0 MB across 444 files, about 2% of its install size.

P9 resolves the tension between P8 and P6. One vendor sorted its guidance into two piles — a handful of security invariants hardcoded in the text, because agents skipped them when the same rules sat one lookup away, and everything else replaced by instructions for looking it up. The answer is not a middle length. It is a short body with a named exception for invariants.

P6 stays in the skip tier: four competing conventions exist for shipping skills, none interoperating, and the files do nothing until a user runs one of the installers.

## E — the error surface and the repair loop

The error message is the only documentation delivered exactly when the agent is wrong.

| ID | Practice | Tier | Channel |
|---|---|---|---|
| E1 | Export a named error class for every failure mode | CONFIRMED | R1, R2 |
| E2 | Give each error class a reference page and link it from the `.d.ts` with `@see` | CONFIRMED | R1, R2 |
| E3 | Make the message name the rejected value and list the accepted ones | CONFIRMED | R6 |
| E4 | Attach a short, stable `code` beside the prose | CONFIRMED | R6 |
| E5 | Put a resolvable documentation URL on the diagnostic itself | CONFIRMED | R6, R3 |
| E6 | Emit every diagnostic as data as well as text | CONFIRMED | R6 |
| E7 | Emit the fix as an applyable edit, and label an unsafe one | CONFIRMED | R6 |
| E8 | Chain the root cause with `cause` instead of swallowing it | CONFIRMED | R6 |
| E9 | Validate options at call time and name the field that is wrong | CONFIRMED | R6 |
| E10 | Suggest the closest valid name when a lookup fails | CONFIRMED | R6 |
| E11 | Report every simultaneous failure in one object | CONFIRMED | R6 |
| E12 | Point the output at the user's code and suppress your own stack frames | CONFIRMED | R6 |
| E13 | Keep file, line, and column in one fixed position in every message | CONFIRMED | R6 |
| E14 | Offer a dry-run mode that prints the plan before anything executes | CONFIRMED | R6 |
| E15 | Detect a violated import-order or global precondition at run time and name it | REASONED | R6 |
| E16 | Print the resolved configuration on demand, naming each value's source file | REASONED | R6 |
| E17 | Say when ambient environment state changed what the command did | REASONED | R6 |

Two observed failures to design against. A CLI printed a friendly header followed by a raw stack trace with no code, no URL, and no fix — while the actual fix appeared in a separate warning above, where it read as an unrelated log line. Another printed a correct code frame and then appended its own internal frames, so an agent grepping the output for `at ` was sent into the library's internals instead of the user's file.

One failure mode costs more than a wasted retry: agents that received an unexplained 400 from invalid test data declared the task complete rather than retrying. An error naming neither the bad value nor the fix can end a run with the work unfinished and reported as done.

E6 keeps JSON behind a flag. Structure by default was recommended by two opinion posts and contradicted by six reproduced tool behaviours.

## D — the documentation site

| ID | Practice | Tier | Channel |
|---|---|---|---|
| D1 | Pre-render the documentation site to static HTML | CONFIRMED | R3 |
| D2 | Do not put documentation behind a login | CONFIRMED | R3 |
| D3 | Serve a raw Markdown twin of every HTML page | CONFIRMED | R3 |
| D4 | If a spec generates your reference pages, publish the spec itself at a stable URL | CONFIRMED | R3 |

R3 is all-or-nothing. A runtime-rendered documentation site returned 7,918 bytes with an empty body; a static one returned 169,596 bytes including every call site. An interactive API viewer returned 1,258 bytes whose entire body was one empty `div` and four script tags.

For D3, prefer appending `.md` to the page path: an agent can construct it from a URL it already holds. If you implement content negotiation instead, send `Content-Type: text/markdown; charset=utf-8`, `Vary: Accept`, and advertise the twin with `<link rel="alternate" type="text/markdown">`.

## M — the retrieval layer

| ID | Practice | Tier | Channel |
|---|---|---|---|
| M1 | Keep the GitHub repository public — it unlocks three zero-effort index channels | CONFIRMED | R4 |
| M2 | Submit the package to Context7 and claim it with `context7.json` | CONFIRMED | R4 |
| M3 | Publish `llms.txt` on the docs domain, not in the tarball, and verify the response body | CONFIRMED | R3, R4 |
| M4 | Bundle an MCP server when your package has live state worth querying | CONFIRMED | R4 |
| M5 | Run a vendor MCP server only if the SDK fronts a paid API | CONFIRMED | R4 |

M2 has a concrete payoff: an unclaimed library fragmented into five competing index entries, with snippet counts from 704 to 5,408 and quality scores from 76.97 to 86.28, and nothing telling the agent which is canonical.

M3 needs its body verified, not its status code. One documentation domain returns HTTP 200 for `/llms.txt` and serves the site's own `index.html` from a catch-all route. Three others return 404 with large HTML bodies.

Address the reading model inside the file. Two packages do: one opens by telling the agent to check the registry for the current version and never to hardcode a version from training data; another wraps its short documentation in a literal `<SYSTEM>` tag.

## V — versioning and change

The documented real-world failure is an agent writing the previous major's API. This group is the response.

| ID | Practice | Tier | Channel |
|---|---|---|---|
| V1 | Emit a runtime error or warning that names the replacement API | REASONED | R6 |
| V2 | Ship a codemod with every breaking major version | CONFIRMED | R6 |
| V3 | Ship a machine-readable migration config, not only prose | CONFIRMED | R6 |
| V4 | Ship a `migrations/` directory with an instruction naming the path agents should read | CONFIRMED | R1 |
| V5 | Bundle types with the package instead of relying on DefinitelyTyped | CONFIRMED | R1, R2, R4 |
| V6 | Pairing with a separately versioned sibling: ship a machine-readable compatibility record | CONFIRMED | R1 |
| V7 | Run `npm deprecate` with a message naming the replacement, the moment anything is superseded | CONFIRMED | R6 |
| V8 | Ship an escape hatch restoring the previous major's implicit behaviour under its own import path | CONFIRMED | R1, R5 |
| V9 | Make the previous major's syntax fail loudly in its new location | REASONED | R6 |

V8 is the only practice here that makes the model's memory correct instead of trying to correct the memory. One charting library made component registration explicit in a major version and shipped an entry point that restores the old automatic behaviour; every memorized old example works again through one import line. The cost is that callers taking it lose the benefit the new major was built for.

V7 is necessary and not sufficient. One deprecated HTTP client has carried a correct message since 2020 and still draws 14,580,123 weekly downloads. Worse is the scope migration that leaves the old name installable with the `deprecated` field empty: an agent's memorized import then silently pins the project to abandoned code.

## C — the repository, for contributors' agents

| ID | Practice | Tier | Channel |
|---|---|---|---|
| C1 | Keep one canonical `AGENTS.md` in the repository root and make `CLAUDE.md` point at it | CONFIRMED | R1-repo |
| C2 | Write `AGENTS.md` as literal commands and numbered rules, not prose about the project | CONFIRMED | R1-repo |
| C3 | Point the README at a skill installer if you keep skills outside the tarball | CONFIRMED | R1 |
| C4 | In a monorepo, put an `AGENTS.md` in each package directory as well as the root | CONFIRMED | R1-repo |

Five repositories implement C1 with a git symlink: `CLAUDE.md` is mode `120000` with the blob content `AGENTS.md`. A sixth uses an 11-byte `CLAUDE.md` containing one import line. Either satisfies the documented behaviour that Claude Code reads `CLAUDE.md` and not `AGENTS.md`.

For C2, an explicit numbered procedure beat prose in one vendor's measurement, with a failure rate falling from 40% of runs to 10%. Treat that as one unreplicated result, and the shape as the durable part.

Instruction-file length has no settled answer: one vendor prescribes under 200 lines, one tool hard-stops at 32 KiB, one measurement found 100 to 150 lines optimal, and an observational study of 2,303 real files found medians of 335 to 535 words and no structural predictor of performance. Everyone who looked recommends a short file; nobody has isolated length from content.
