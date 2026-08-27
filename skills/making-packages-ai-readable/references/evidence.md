# Evidence, provenance, and what nobody has measured

Read this file before quoting any number on this topic. Several figures in wide circulation trace to vendor self-measurement, SEO aggregators, or research that does not exist.

## Numbers you can quote, with their provenance

Measured in real logs, tarballs, registries, or peer-reviewed papers:

| Figure | What it measures | Provenance |
|---|---|---|
| 97% of published `llms.txt` files received zero requests in May 2026; 28% of 137,210 traffic-carrying domains serve one | Direct consumption of `llms.txt` | Server-log study across 137,210 domains, published 2026-06-15. A `Claude-Code` user agent does appear in the requests that arrived |
| 18 of 18 AI-favoured packages ship `.d.ts` and a subpath `exports` map; 1 of 5 controls does | The widest confirmed artifact gap | 23 published tarballs downloaded and inspected |
| 184,139,924 weekly downloads for a package with zero `.d.ts` files and no `exports` map | Popularity does not imply readiness | Live registry read, week of 2026-07-28 |
| 262 lines of `tsc` output versus 4 lines, same file, one `skipLibCheck` flag | Optional peer types on the root export | Compilation run in session |
| `tsc --noEmit` exits 0 on a `@deprecated` call | The limit of `@deprecated` | Reproduced twice, on two packages. TypeScript declined the feature request |
| 7,918 bytes with an empty body versus 169,596 bytes of real HTML | Client-rendered versus static docs | Two fetches, 2026-08-05, with both `curl` and an agent fetch tool |
| 1,258 bytes total, body is one empty `div` plus four script tags | An interactive API-reference viewer | Direct fetch, 2026-08-05 |
| One library fragmented across five index entries: 704 to 5,408 snippets, scores 76.97 to 86.28 | The cost of an unclaimed index entry | Live index queries |
| 19.7% of 2.23M generated samples contained a hallucinated package name; 205,474 unique invented names | Models inventing packages that do not exist | 576,000 prompts across 16 models, peer-reviewed, USENIX Security 2025 |
| 43% of invented names recurred in all ten runs of the same prompt; 58% in more than one | Invented names are stable outputs | Same paper. This is the figure that justifies defensive name registration |
| 4.62% to 6.10% across five frontier models; 53 invented names still unregistered at test time | Current invention rate | 2026 re-evaluation, ~40,000 prompts |
| 8.7% of invented Python names were valid npm packages; 0.17% matched a deleted package | Cross-ecosystem name bleed | Third paper. Rules out stale training data as the cause |
| 14,580,123 weekly downloads for a package deprecated with a correct message since 2020 | Deprecation is necessary and not sufficient | Live registry read, 2026-08-04 |
| 64% relative difference in resolve rate between a purpose-built agent interface and a shell-only baseline, same model | Feedback design matters at all | SWE-agent, NeurIPS 2024. Measures a whole agent scaffold, not one package's error text |

## Numbers to mark or refuse

| Figure | Problem |
|---|---|
| "Markdown saves over 90% of tokens against HTML" | Two vendors publish two different round numbers, neither with a stated method |
| "31% fewer tokens and 66% faster" for agent-facing docs | Vendor self-measurement against an unnamed comparison set |
| Agent traffic reaching about 40% of one vendor's documentation traffic | One vendor's self-reported log analysis, no method. Attribution depends on user-agent strings that are wrong in both directions. Quote it as marked, not as a fact |
| "70% of agent failures stem from missing context", attributed to a named university | Traced and refuted. The blog conflated two unrelated real figures. No such study |
| Crash-free sessions rising 93.4% to 99.9% after remediating agent-written code | Real and instrumented, but one consultancy, one application, self-reported, and it measures a remediation project rather than any single practice |
| Vendor before-and-after evaluations of instruction files | Each measures a bundle of content changes at once, single-vendor and unreplicated |
| Any single "the JavaScript hallucination rate" | Two studies report opposite JavaScript-versus-Python orderings. Cite one and name it. Do not average them |
| Any hallucination rate as precise | One study's own methodology counted real framework-scoped imports as inventions. Every rate here carries unknown inflation from that cause |

## Claims the evidence contradicts

An agent researching this topic reaches these claims quickly. Each one is wrong or overstated:

| Claim in circulation | What was found |
|---|---|
| Coding agents fetch `llms.txt` directly and unprompted | 97% of files got zero requests in a month. It happens rarely and never as discovery. Serve it for the indexes |
| Claude Code reads `AGENTS.md` | Its own documentation states it reads `CLAUDE.md`, not `AGENTS.md`. The support request was open and unassigned. One framework's docs claim otherwise and that framework works around it by generating a `CLAUDE.md` |
| Ship `llms.txt` in the package | Zero of about 40 packages do. The specification scopes itself to website roots |
| Ship a generated API report in the tarball | Zero found. One vendor generates a 101,572-byte report and excludes it deliberately |
| Submit your docs to an editor's in-editor index | That feature was announced as retired on 2026-08-04, in favour of agentic web search |
| `@deprecated` warns the agent | It reaches hover only. The compiler stays silent by design |
| A long example-rich README signals readiness | Two controls beat 14 of 18 favoured packages on length and code-block count |
| A `CHANGELOG.md` is an AI signal | Three of five control packages ship one |
| An `llms` field in `package.json` is worth adding for effect | One real package ships it; the maintainer who proposed it states no agent reads it |

## What nobody has measured

Say so when one of these comes up, rather than filling the gap with a plausible number:

- **No study isolates one package-side practice against agent success.** Not JSDoc density, not error quality, not `llms.txt`, not naming. Every "this helps" claim here is either an observed artifact or a traced mechanism.
- **Nothing measures whether an agent opens a file it has permission to open.** Every tarball practice rests on that unmeasured step.
- **Nothing separates the type surface from training data** as a source of an agent's correctness on a well-known package.
- **The version-skew mitigations are unmeasured individually.** Codemods, runtime warnings, escape hatches and migration configs are all confirmed as artifacts and unmeasured for effect.
- **Retrieval-layer effects are unmeasured.** Claiming an index entry demonstrably changes what exists under which identifier, not what the agent writes.
- **Naming.** Nothing measures whether a clear name on a real package improves correct calls. The vendor that states the naming rule most plainly also reports the effect varies by model.
- **Instruction-file length.** Four positions, three of them numeric, and the largest observational study found no structural predictor at all.
- **The economics.** Nothing measures what these practices cost in hours or return in adoption. Cost lines are engineering-effort estimates, not measurements.

## Open contradictions

Do not resolve these by averaging:

1. **Document in the type surface, or on the website?** One large package carries almost no JSDoc on its most-used API and serves 260,138 bytes of concatenated documentation on the web. Another does the reverse with 10,469 doc blocks inside the tarball and no comparable web file. Both are widely used. No study compares the two strategies. The asymmetry that does exist: index layers parse Markdown and do not parse declaration files, so a package documented only in JSDoc gives them nothing to index.
2. **Who is the README for, once an `AGENTS.md` exists?** Three published positions, none reconciled: lean human-facing README plus short agent file; a good README makes the agent file nearly unnecessary; prose is the wrong artifact for a machine at all.
3. **Structure by default, or behind a flag?** Two opinion posts argue for JSON output by default; six reproduced tool behaviours argue for a flag.
4. **JavaScript or Python hallucinates more names?** Two studies, opposite orderings.
