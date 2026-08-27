---
name: writing-structure
description: "MANDATORY before creating or updating any technical document, in any repository, at any time — a README, AGENT.md, design doc, ADR, tutorial, reference page, docs/ tree, release notes, or any file whose job is to explain something. This is an obligation, not a suggestion — if there is even a 1% chance the task touches what documents exist, what goes in them, or in what order, load this skill first; documentation structured without it does not meet the bar and gets restructured. It carries Google's rules — SWE at Google ch. 10, Google's internal docguide, the Technical Writing courses — for document types, audience and scope declaration, content order, linking instead of duplicating, deletion, and freshness. Indirect asks count: \"document this package\", \"the docs are a mess\", \"where should this be written down\". Sentence-level prose is dani:writing-style's job."
---

# Structuring documentation

This skill governs what documents you create, what belongs in each one, in what order the content flows, and how the document set stays correct over time.

The rules are Google's, not improvised. They come from *Software Engineering at Google*, chapter 10 (Tom Manshreck), Google's internal documentation guide (docguide), the Technical Writing One and Two courses, and Google's design-doc practice as described by Malte Ubl. Every rule below traces to a Google source file that ships with this skill under `references/`; the table at the end maps rules to files.

**Audience**: an agent or engineer about to add or change documentation in a repository.

**Non-scope**: the sentences themselves — word choice, voice, lists, tone. That is the `dani:writing-style` skill. Product UI copy is also out of scope.

```
ONE PURPOSE PER DOCUMENT. ONE HOME PER FACT.
```

A document with two purposes serves neither — split it. A fact stored in two places is already wrong in one of them, and you don't know which. Every other location links to the fact's home.

## Rule order

Google's style guide puts project style above Google's own style (`style-guide/index.md`, "Reference hierarchy"). Apply the same order here:

1. The project's own conventions: CLAUDE.md, AGENT.md, an existing docs/ layout, house templates.
2. This skill.
3. The captured sources, for anything this skill does not cover.

When you depart from a rule, depart consistently across the whole document set.

## Before you write: declare the document

Before creating or restructuring any document, state this one line — in the conversation, or at the top of your plan:

> This is a **\<type\>** for **\<audience\>**, so that they can **\<goal\>**.

If you cannot fill all three slots, you are not ready to write. The line is Google's audience discipline compressed. The full version (`tech-writing-courses/one/documents.md`) asks four questions:

- Who is the target audience?
- Why are they reading this document — what is their goal?
- What do they already know before reading?
- What should they know, or be able to do, after reading?

The answers to the last two questions define the document's outline.

## Choose one document type

The following table lists the document types Google recognizes. Pick exactly one per document.

| Type | Its one job | The rule that defines it |
|---|---|---|
| README | Orient a visitor to a directory | A short summary plus pointers — never the documentation itself |
| Reference | State the usage contract of code | Complete and consistent; single-sourced from code comments |
| Tutorial | Take a newcomer to a first working result | Assume nothing; number only user actions |
| How-to (task) guide | Answer one "How do I…?" | One task, ordered steps, no theory detours |
| Conceptual doc | Explain how or why a system works | Clarity over completeness; may skip edge cases the reference covers |
| Design doc | Record a decision and its trade-offs before the code exists | Alternatives and trade-offs are the content, not implementation detail |
| Landing page | Route readers to the right document | Links only — a traffic cop, nothing else |

Do not mix types. Google's early wiki mixed conceptual text, reference entries, and link dumps on single pages; those pages "fail because they don't serve a single purpose" and grow until nobody reads them (`swe-book/ch10-documentation.md`). When new content stops fitting the declared type, the content is telling you it needs its own document. *One purpose per document.*

Documentation also exists below the level of standalone pages. docguide's spectrum runs: meaningful names → inline comments → method and class comments → README → docs/ directory → design docs (`docguide/best_practices.md`). Hold each fact at the lowest level that can carry it: a fact that fits in a good name needs no comment, and a fact that fits in a comment needs no page.

## The opening every document owes its reader

Busy readers may read only the first paragraph of a 76-page document, so the first screen answers their essential questions (`tech-writing-courses/one/documents.md`; `swe-book/ch10-documentation.md`, "WHO, WHAT, WHEN, WHERE, and WHY"). State, in order:

- **Scope** — what the document covers. "This document describes the design of Project Frambus."
- **Non-scope** — what a reader might reasonably expect but will not find. "It does not describe the related Project Froobus." List only plausible expectations, not arbitrary exclusions.
- **Audience and prerequisites** — roles, assumed knowledge, and required prior reading.
- **Key points** — the conclusions, up front. Anchor new ideas to ones the reader already holds: "similar to quicksort, except that…".
- **Freshness** — when the document was last known true, and who owns it.

The opening is a contract. After drafting, re-read it and check the body delivers exactly what it promises — Google calls this review the document's quality assurance (`tech-writing-courses/two/large-docs.md`).

## Order the content

These rules come from `tech-writing-courses/two/large-docs.md` and chapter 10; they define what the user of this skill would call meaning flow:

- **Outline before drafting.** Move topics while they are cheap to move. Share the outline before writing the body.
- **Why before what.** Before asking the reader to perform a task, tell them why they are doing it.
- **Disclose progressively.** Introduce a term or concept next to the step that needs it — not in a glossary dump up front. Start with the smallest case and add complexity in steps.
- **Alternate concept and practice.** Explain a concept, then show the reader applying it. The alternation carries engagement.
- **History goes last.** Project history, background, and rationale live at the end or behind a link, never at the front.
- **Task-based headings.** Name the reader's task ("Creating the site"), not your tool ("Running the carambola command").
- **Text under every heading.** Never stack two headings with nothing between them; give one or two orientation sentences.
- **Beginning, middle, end.** Even short documents get sections; sections are the reader's roadmap. Introducing a point briefly up front and arguing it in detail below is the one sanctioned duplication — it lives inside a single document.

One long document or a set of short ones (`tech-writing-courses/two/large-docs.md`): readers new to the subject do better with shorter interconnected documents — overviews, how-to guides. Experienced readers handle long forms well — deep tutorials, best-practice guides, reference pages. Reference pages are scanned, not read, so their length matters less than their consistency.

## Reference, do not repeat

*One home per fact.* The rules that enforce it:

- **Duplication is evil** (`docguide/best_practices.md`). Do not write your own guide to a common technology or process — link to the canonical guide. If the canonical guide is stale, fix it there; other teams welcome the contribution.
- **Designate a canonical document** when several overlap. Consolidate into it; deprecate the rest (`swe-book/ch10-documentation.md`).
- **Single-source reference docs.** Reference content is generated from code comments, not written twice.
- **Descriptive link text** (`style-guide/highlights.md`). The linked words name the destination; never "click here".
- **README contract** (`docguide/READMEs.md`). Every package-level `README.md` states or links: what the package holds and what it is for; points of contact; status (deprecated, not for general release); how to use it, with copyable commands or sample code; links to further documentation.
- **Landing pages route, only.** If a landing page does more than link, it is failing; split the team-facing page from the user-facing page.
- **External locations must be discoverable.** Documentation kept in Drive, a wiki, or Notion exists only if the README links to it obviously.

## Design docs

A design doc records a decision while changing it is still cheap. Its anatomy, in order (`design-docs/design-docs-at-google-malte-ubl.md`):

1. **Context and scope** — objective background, kept succinct.
2. **Goals and non-goals** — bullet lists. A non-goal is a plausible goal deliberately dropped ("ACID compliance"), never a negated goal ("must not crash").
3. **The design** — overview first, then detail. The trade-offs are the point: given the context and goals, show why this solution best satisfies them. Include a system-context diagram; sketch APIs and storage only as far as the trade-offs require — never paste full schemas or interface definitions, because they bloat the doc and rot. Code appears only for novel algorithms.
4. **Alternatives considered** — each with its trade-offs and why the chosen design wins under the stated goals. This section is what makes the document worth reading later.
5. **Cross-cutting concerns** — security, privacy, observability; short sections each.

Sizing: 10–20 pages fits a large project; a 1–3 page mini design doc fits an incremental change — same steps, tighter.

When *not* to write one: when the solution is unambiguous. If the draft reads as an implementation manual — "this is how we will build it", with no trade-offs and no alternatives — skip the document and write the code.

Lifecycle: iterate rapidly with close collaborators, then review wider. While the system is unshipped, keep the doc updated as reality corrects the plan. After shipping, do not rewrite history — record changes as new documents linked from the original.

## Tutorials

Tutorial rules from chapter 10's worked bad-then-fixed example:

1. Number every user action. Do not number system responses — fold them into the step that triggers them.
2. Put one atomic user operation in each step.
3. Assume nothing. State unavoidable assumptions as prerequisites at the top.
4. Show input and output on separate, monospaced lines.
5. Write or debug the tutorial in your first days on a project, while you still see it with newcomer eyes.

## Keep the set alive

A document set decays by default. The maintenance rules:

- **Update docs in the same change as the code** (`docguide/best_practices.md`). Not in a follow-up. The reviewer checks both together.
- **Delete dead docs.** A wrong document is worse than no document: it misinforms with authority. When Google deprecated its wiki, about 90% of the pages had no views or updates in the preceding months. If deletion feels risky, mark the page — "This no longer works" plus a pointer — which beats silence.
- **Track freshness.** Give each document an owner and a last-reviewed date; review on a schedule.
- **Review documents like code**, in three passes (`swe-book/ch10-documentation.md`): a technical review for accuracy by a subject-matter expert; an audience review for clarity by someone unfamiliar with the domain; a writing review for consistency. Even one of the three beats zero.

## The quality triangle

Completeness, accuracy, and clarity trade against each other; a single document rarely holds all three (`swe-book/ch10-documentation.md`). Choose by type: a reference maximizes completeness, a conceptual doc maximizes clarity and may drop rare cases, a design doc maximizes accuracy of the trade-offs. The definition to optimize for: *a good document is the document doing its intended job.*

## Why the effort pays

- A document is written once and read hundreds of times; the cost amortizes across every reader (`swe-book/ch10-documentation.md`).
- Writing the docs tests the design: "If you can't explain it and can't define it, you probably haven't designed it well enough."
- DORA's research measured documentation quality as a multiplier on engineering practices: trunk-based development predicted a 36% improvement in software delivery performance where documentation quality was low, and 1525% where it was high (`research/dora-capability-documentation-quality.md`).

## Excuses that do not survive the rules

| Excuse | Reality |
|---|---|
| "I'll put everything in one document so nothing gets missed" | Mixed-purpose documents stop being read at all. One purpose per document; split. |
| "I'll copy that section here for the reader's convenience" | Two copies means one is stale. Link to the fact's home. |
| "This doc is too small to need an introduction" | Scope plus audience is two sentences. Write them. |
| "I'll write the docs once the code settles" | Docs land in the same change as the code. Later is never. |
| "Deleting this old doc feels risky" | A wrong doc misinforms with authority. Delete it, or mark it dead with a pointer. |
| "The background should come first" | Readers need background last, if at all. Lead with what they came for. |
| "More detail makes the doc better" | Minimum viable documentation: brief and utilitarian beats long and exhaustive. |

## Sources

Every file cited in this skill ships with it: a path like `docguide/best_practices.md` resolves to `references/docguide/best_practices.md`. The files are verbatim copies from the capture corpus at `~/personal-projects/google-documentation-skill/sources/`, which holds their provenance and capture dates. The docguide and opendocs files are byte-for-byte copies of Google's repositories; course and book pages are HTML-to-Markdown extractions — quote their content, not their line numbers.

| Topic | File under `references/` |
|---|---|
| Best practices, duplication, the spectrum | `docguide/best_practices.md` |
| Minimum viable documentation | `docguide/philosophy.md` |
| README contract | `docguide/READMEs.md` |
| Doc types, audiences, reviews, freshness, quality triangle | `swe-book/ch10-documentation.md` |
| Scope, non-scope, audience questions | `tech-writing-courses/one/documents.md` |
| Outlines, introductions, headings, progressive disclosure | `tech-writing-courses/two/large-docs.md` |
| Design doc anatomy and lifecycle | `design-docs/design-docs-at-google-malte-ubl.md` |
| Rule precedence hierarchy | `style-guide/index.md` |
| Descriptive link text, style overview | `style-guide/highlights.md` |
| Documentation maturity levels, doc-type taxonomy | `opendocs/audit/checklist.md` |
| Fill-in service-doc templates | `opendocs/service_docs/templates/` |
| Evidence: documentation as multiplier | `research/dora-capability-documentation-quality.md` |

## Bottom line

One purpose per document. One home per fact. Declare type, audience, and goal in one line before you write; after you draft, check the opening's promise against the body. When this skill and the project's own conventions disagree, the project wins.
