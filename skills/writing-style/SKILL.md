---
name: writing-style
description: "MANDATORY whenever you write or edit technical prose, in any file, at any time — documentation pages, READMEs, ADRs, design docs, code comments, commit and MR descriptions, release notes, error messages, or any explanatory text you are about to deliver. This is an obligation, not a suggestion — load it before writing your own drafts, not only when asked to polish; prose produced without it does not meet the bar and gets rewritten. Indirect asks count: \"make this clearer\", \"shorten this\", \"review this draft\". It carries Google's rules — Technical Writing One and Two, the developer documentation style guide and its A–Z word list, the error-message course — for word choice, vocabulary (every name the reader lacks explained in words they own — no re-teaching what they know), sentences, paragraphs, lists and tables, tone, formatting mechanics, and a mandatory self-edit gate. Choosing document types and ordering content is dani:writing-structure's job."
---

# Technical writing style

This skill governs the prose itself: the words, sentences, paragraphs, lists, and tone of any technical text you produce.

The rules are Google's. They come from the Technical Writing One and Two courses, the Google developer documentation style guide (including its A–Z word list), and Google's error-message course. Every rule below traces to a Google source file that ships with this skill under `references/`; the table at the end maps rules to files. One section departs from that provenance: the vocabulary rule is Danil's own convention, and it names its sources in place.

**Audience**: an agent or engineer producing or editing technical text.

**Non-scope**: which documents to create and how to order their content — that is the `dani:writing-structure` skill. Product UI copy follows Material Design's content rules instead and is out of scope.

```
ACTIVE VOICE. ONE IDEA PER SENTENCE. EVERY WORD EARNS ITS PLACE.
```

## Rule order

Google's style guide places project style above itself (`style-guide/index.md`). The order here:

1. The project's own conventions — house terms, an adopted style guide, CLAUDE.md rules.
2. This skill.
3. The word list, for any specific term: `style-guide/word-list.md`.
4. Google's own fallbacks beyond that: Merriam-Webster for spelling, *The Chicago Manual of Style* (17th ed.) for nontechnical style, the Microsoft Writing Style Guide for technical style.

The guide's own escape valve, quoting Orwell: "Break any of these rules sooner than say anything outright barbarous." Depart when departing genuinely improves the text — then depart consistently.

## Vocabulary — explain the names the reader lacks, in words they own

**Give the reader the context they lack — the full picture, and not one line re-teaching what they already know.** A text speaks in names — processes, entities, fields, statuses, error codes, parts of the logic — and some of those names the reader meets cold. Explaining exactly those, in words the declared audience already owns, is what separates a text that transfers a mental model from one that lists nouns. Explaining the rest buries the definitions that matter.

This rule is Danil's own convention, stated in the vault's context rules (`Engineering/Documentation/explaining_a_planned_change.md` §3 and `adr_structure.md`, 2026-08-10), the writer agent's contract, the global CLAUDE.md rule "Always explain the things you name", and his exclusion rules of 2026-08-11. Google's words lesson (`tech-writing-courses/one/words.md`) carries the first-use half. Locating the text in the bigger picture is the structure notes' and `dani:writing-structure`'s job; this rule owns the words.

- **Build the vocabulary before the text.** Walk the material and list every name it uses, then run the test below on each. In a document, the surviving definitions sit in the context section, before the mechanism; in a short answer, each gets its line at first mention.
- **The test: a name goes in only when the reader can define it neither from their daily work nor from one web search.** Daily work removes what the reader lives in; one web search removes what the world documents. A name that survives both filters is task jargon and goes in — and when you are genuinely unsure what the reader owns, it goes in too.
- **Three exclusions cover the daily-work half.** For the default reader of an internal plan, ADR, or answer — a teammate — these stay out:
  - **the system being worked on** — "core, the central Payment Nexus AdonisJS application" explains the reader's own workplace to them;
  - **our own entities** — the DB tables and models of the system the team owns, such as `TenantCustomer`; an external system's entities go in;
  - **the field's standard terms** — KYC, PCI DSS, VIBAN for a payments engineer: the audience owns them by profession.

  The exclusions read against the declared audience. When the audience is declared new to the project or non-technical, their daily work covers less, and the same names move back in.
- **First use still explains.** The vocabulary defines the language the text is written in; it does not replace saying what a thing is and what it holds the first time it appears. The same rule binds a summary — a summary that only names things without explaining them is a list of nouns.
- **Define in plainer words than the term.** A definition made of more jargon defines nothing. Re-read each definition as the declared audience and rewrite until it uses only words they own.
- **Names hide outside the prose too.** A field inside a pasted code block, a rule cited by number, a term borrowed from a sibling document — each is a name the reader meets, and each runs the same test.

Six entries from one Payment Nexus plan show the filter working:

| Entry | Verdict |
|---|---|
| `TenantCustomer` — the database row for one customer of one tenant | Out — our own entity; the reader queries this table weekly. |
| KYC — "know your customer": the identity check a regulated institution runs before opening an account | Out — the field's standard term; a payments engineer owns it. |
| core — the central Payment Nexus AdonisJS application | Out — the system the reader works on, explained to its own team. |
| Verification provider — the outside service that ran the check and holds its result; Sumsub is the first one Payment Nexus integrates | In — the external party the plan keeps referring to. |
| Applicant — the verification provider's record of one person: documents, answers, and the reviewers' decision; Payment Nexus never creates one | In — an external system's entity, unknowable from ours. |
| Eligibility gate — one of the four checks a VIBAN request must pass before Payment Nexus contacts any bank | In — task-coined shorthand for a process of our own. |

The difference one definition makes, on one sentence:

| Names without meaning | Explained |
|---|---|
| "the gate reads `originalAmount`, so drift is suppressed" | "`originalAmount` is a field on the CRM deposit record. It stores the amount the client paid, in the ticket's own currency. The code reads it to decide whether to send an update." |

BEFORE delivering any text:

1. WALK the finished text and LIST every name it uses — including names inside code blocks, tables, and citations.
2. STRIKE the names the reader already owns: the system itself, its own entities, the field's standard terms, and anything one web search settles.
3. CHECK that every surviving name carries its one line — what it is and what it does here — at first use or in the vocabulary.
4. RE-READ each definition as the declared audience; a definition they cannot parse fails the same test.

Both failures have a price, and the record shows the first: on 2026-08-10 alone, three documents shipped with undefined task-coined names, and each cost a flagged gap plus follow-up rounds after delivery (the writer agent's feedback log, `Engineering/Agents/writer_agent_feedback.md`, records all three). One defining line costs seconds; a missing one costs the reader a wrong mental model and a debugging session. The opposite failure is quieter: a vocabulary that re-teaches the reader their own system buries the two definitions they actually needed.

## Words

- **Define each new or unfamiliar term at first use** — inline if the definition is short, by link if a good definition exists elsewhere. What counts as new, and the test that decides: the vocabulary section above.
- **One term, one concept, everywhere.** Never rotate synonyms for variety; a new word claims a new meaning. If you call it a *directory* once, it is never a *folder* later.
- **Spell out an abbreviation at first use**, with the abbreviation in parentheses; abbreviate after.
- **Kill ambiguous pronouns.** If *it*, *this*, or *that* could point at two nouns, repeat the noun. Never start a sentence with a bare *this* — put the noun immediately after it.
- **No idioms, no colloquialisms, no cultural references.** They fail for non-native readers and for translators; translated text already runs about 1.5 times the length of the English (`ui-writing/m3-global-writing.md`).
- **Match jargon to the declared audience.** Explain everything the audience does not already own.

The word list flags specific words. The entries below are verified against the capture; for anything else suspicious, search `style-guide/word-list.md` directly.

| Never write | Write instead | Word-list entry |
|---|---|---|
| in order to | to | line 1066 |
| just (as filler) | delete it | line 1137 |
| simple, simply | delete it — what is simple for you may not be simple for the reader | line 1805 |
| easy, easily | delete it, or show the actual steps | line 661 |
| via | name the real mechanism: through, by using | line 1931 |
| leverage | use, build on | line 1248 |
| e.g. | for example, such as | line 670 |

## Sentences

- **Active voice.** The actor performs the verb. "The installer sets the flag", not "the flag is set" — passive hides who acts, and the reader needs to know.
- **Specific verbs.** Replace *occurs*, *happens*, and forms of *to be* with the verb that names the event: *fails*, *generates*, *raises*, *deletes*.
- **One idea per sentence.** A sentence carrying two ideas becomes two sentences. Splitting is cheaper than parsing.
- **Three or more items in a sentence become a list.**
- **Delete *there is* and *there are* openings.** Start with the real subject: "There are two flags that control retries" → "Two flags control retries."
- **Condition before instruction** (`style-guide/highlights.md`). "If the build fails, check the log" — the reader decides whether the sentence applies before spending effort on it. Same for purpose: "To start the server, run:".
- **Keep sentences short.** Fewer words per sentence means fewer chances to misread, and shorter output after translation.

## Paragraphs

- **The first sentence carries the point.** Scanners read only first sentences; make each one a fair summary of its paragraph.
- **One topic per paragraph.** Sentences off the topic move out or die.
- **Three to five sentences.** Beyond about seven, split. A run of one-sentence paragraphs is a broken list — merge them, or make them a real list.
- **A good paragraph answers three questions**: what am I telling you, why does it matter, how do you use it (`tech-writing-courses/one/paragraphs.md`).

## Lists and tables

- **Numbered list** when order matters; **bulleted list** when it does not; **description list** for term-and-definition pairs.
- **Keep items parallel**: same grammar, same shape, same category. The first item sets the pattern the rest must follow.
- **Start numbered items with an imperative verb**: "Run…", "Open…", "Set…".
- **Introduce every list and every table** with a sentence saying what it holds; end that sentence with a colon.
- **Punctuate consistently**: items that are sentences take periods; fragments take none.
- **Use a table** when readers will compare items across the same set of properties; put each property in its own column.

## Tone and person

- **Second person.** Address the reader as *you*. Do not mix *we* and *you* in the same context, and do not use *we* to mean the reader and yourself.
- **Conversational and friendly without being frivolous** (`style-guide/highlights.md`). Plain and direct; no marketing voice; no exclamation points doing the enthusiasm.
- **Never pre-announce.** No promises of future features, future docs, or upcoming fixes.
- **Reserve *please*** for asking something genuinely inconvenient. Instructions need no politeness padding: "Click **Save**", not "Please click **Save**".
- **Stay positive.** State what to do rather than scold what was done; do not be overly apologetic.

## Mechanics

- **Sentence case** for titles and headings: "Choose the correct type of list", not "Choose the Correct Type of List".
- **Serial comma**: "a, b, and c".
- **Code font** for identifiers, filenames, commands, and literal values.
- **Bold** for UI element names: "click **Save**".
- **Unambiguous dates**: a global reader must not be able to misparse them — spell the month or use ISO order, never 07/12. Details: `style-guide/dates-times.md`.

## Emphasis: the important thing comes first

The same rule operates at every level of the text:

- Document level: key points in the opening (the `dani:writing-structure` skill owns this).
- Paragraph level: the point in sentence one.
- Sentence level: condition first, then instruction; main clause early.
- Answer first, explanation after. Never make the reader dig through background to find the answer.
- Bold only what a scanning reader must catch. When everything is bold, nothing is.

## Error messages

Error text is documentation read at the worst possible moment. The checklist (`tech-writing-courses/error-messages/summary.md`):

1. Identify the cause. If the user supplied an invalid value, name that value.
2. State the violated requirement or constraint — permissions, limits, formats.
3. Explain how to fix the problem; show an example of valid input when it helps.
4. Be concise without becoming cryptic. No double negatives, no exceptions to exceptions.
5. Use words the target audience owns, and use the same terms the docs use.
6. Format long messages with progressive disclosure or a link to fuller docs.
7. Keep the tone positive and do not be overly apologetic.

## Sample code

From `tech-writing-courses/two/sample-code.md` (summarized in `tech-writing-courses/two/summary.md`):

- Sample code is accurate, current, and actually runs.
- Keep it short and clear; comment what is not obvious.
- Provide anti-examples — "don't do this" — next to examples.
- In tutorials, order samples from simplest to most complex; the simplest use case always comes first.

## Illustrations

From `tech-writing-courses/two/illustrations.md` (summarized in `tech-writing-courses/two/summary.md`):

- Write the caption before creating the illustration; the caption states the takeaway.
- Constrain each figure to one idea; split crowded diagrams.
- Direct attention with the caption or a visual cue on the image.
- Always provide alt text.

## The self-edit gate

BEFORE calling any text finished, run these five steps:

1. Re-read the text as the declared audience — their role, their goal, their assumed knowledge. Every term they would not know must be defined — the vocabulary section's test decides which, and its exclusions decide which not.
2. Voice it — read it aloud, or mentally. Anything you stumble on, the reader stumbles on harder. Rewrite it.
3. Run the delete pass. Every word carries information or an action; cut fillers and every flagged word from the table above.
4. Check every list for parallelism and every list and table for its introductory sentence.
5. For a long document, check the introduction's promises against the body.

Write long, then cut. "If I had more time, I would have written you a shorter letter" — the short version costs an editing pass, and the cost amortizes over every reader (Pascal, quoted in *SWE at Google*, chapter 10). Google's own guidance on LLM-assisted revision — reorganize, copy-edit, flag stylistic and logical issues — ships at `tech-writing-courses/two/llms.md`.

## Excuses that do not survive the rules

| Excuse | Reality |
|---|---|
| "Passive voice sounds more professional" | It hides the actor, and the reader needs the actor. Formal is not the goal; clear is. |
| "Everyone knows this term" | The test is the reader, not you. A task-coined name goes in however obvious it feels; only what the reader's daily work or one search covers stays out. |
| "This term is obvious to an engineer" | Task-coined names are not engineering terms. One defining line costs seconds; a wrong mental model costs a debugging session. |
| "Defining more is safer than defining less" | A definition of what the reader knows buries the ones they need. The vocabulary is the context the reader lacks, not an inventory. |
| "The text is too long to define every name" | Long moves the vocabulary up front as a list. It never means skip the definitions. |
| "The vocabulary list already covers it" | The list defines the text's language; first use still says what the thing is and what it holds. |
| "*Simply* makes the text encouraging" | It shames whoever finds the step hard. The word list orders it deleted (line 1805). |
| "Synonyms keep the prose from repeating" | A new word reads as a new concept. Repeat the term. |
| "This nuance needs one 45-word sentence" | It needs two sentences, or a list. |
| "I'll fix the style after the content is done" | The delete pass and the read-aloud pass ARE how the content gets done. Unclear text ships as wrong text. |
| "*Please* and *sorry* soften the error" | Naming the cause and the fix softens the error. Padding delays it. |

## Sources

Every file cited in this skill ships with it: a path like `style-guide/word-list.md` resolves to `references/style-guide/word-list.md`. The files are verbatim copies from the capture corpus at `~/personal-projects/google-documentation-skill/sources/`, which holds their provenance and capture dates. Course and style-guide pages are HTML-to-Markdown extractions — quote their content, not their line numbers; the flagged-words line numbers refer to the shipped word-list file.

| Topic | File under `references/` |
|---|---|
| Vocabulary: explain the names the reader lacks | Danil's convention — vault notes `Engineering/Documentation/explaining_a_planned_change.md` §3 and `adr_structure.md` (context rules, 2026-08-10) plus his exclusion rules of 2026-08-11, global CLAUDE.md "Always explain the things you name"; first-use grounding: `tech-writing-courses/one/words.md` |
| Words: definitions, consistency, pronouns | `tech-writing-courses/one/words.md` |
| Active voice | `tech-writing-courses/one/active-voice.md` |
| Specific verbs, *there is* | `tech-writing-courses/one/clear-sentences.md` |
| Short sentences, filler removal | `tech-writing-courses/one/short-sentences.md` |
| Lists and tables | `tech-writing-courses/one/lists-and-tables.md` |
| Paragraphs | `tech-writing-courses/one/paragraphs.md` |
| Rule hierarchy, breaking the rules | `style-guide/index.md` |
| Tone, person, mechanics overview | `style-guide/highlights.md` |
| Specific words, A–Z | `style-guide/word-list.md` |
| Date formats | `style-guide/dates-times.md` |
| Self-editing techniques | `tech-writing-courses/two/editing.md` |
| Error messages | `tech-writing-courses/error-messages/summary.md` and its 14 lesson files |
| Sample code | `tech-writing-courses/two/sample-code.md` |
| Illustrations | `tech-writing-courses/two/illustrations.md` |
| Writing for translation | `ui-writing/m3-global-writing.md` |
| Accessible writing | `tech-writing-courses/accessibility/` |

## Bottom line

Active voice. One idea per sentence. Every word earns its place. Then run the self-edit gate — text you have not re-read as its reader is a draft, not a deliverable. Project conventions outrank this skill; this skill outranks habit.
