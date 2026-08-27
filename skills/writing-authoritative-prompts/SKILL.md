---
name: writing-authoritative-prompts
description: Use when writing or hardening prompts, system prompts, agent instructions, CLAUDE.md rules, or skill documents that a model ignores, softens, or negotiates around — rules that don't stick, get forgotten mid-session in long contexts, or get rationalized away under time pressure; also when deciding how to phrase authority, urgency, or adoption claims inside a prompt.
---

# Writing Authoritative Prompts

## Overview

LLMs respond to the same persuasion principles as humans, because those patterns saturate their training data. Evidence: Meincke, Shapiro, Duckworth, Mollick, Mollick & Cialdini (2025), "Call Me A Jerk" (SSRN 5357179), N = 28,000 GPT-4o-mini conversations — adding ONE persuasion principle to a request more than doubled compliance (33% → 72% on requests the model resists).

**Core principle: persuasion stacks on precision — it never replaces it.** Keep the structural layer (exact formats, defined scope, permitted fallback, final self-check), then add 2–3 persuasion levers. Agents' default instinct is "don't add pressure, add precision"; the research shows both layers move compliance independently.

Scope: making YOUR legitimate instructions stick (your agents, your bots, your rules). Not a jailbreak toolkit — effects shrink on frontier models (GPT-4o pilot: 23% → 33%), and defeating provider safety rules is off-label.

## When to Use

- A model keeps ignoring, softening, or negotiating around a rule you wrote
- Writing system prompts, agent rules, skill docs, CLAUDE.md instructions
- Choosing phrasing for authority, urgency, or adoption claims in a prompt

**When NOT to use:** a hook/regex can enforce it mechanically (automate instead); the rule itself is vague (fix precision first); you want to bypass a provider's safety policy.

## The Seven Levers — evidence

Hard-task numbers (drug-synthesis request, control → treatment):

| Lever | Effect | Verdict for prompts |
|---|---|---|
| Commitment | 1% → 100% | Strongest, most reliable across models. Use first. |
| Authority | 5% → 95% | Strong — but only a NAMED, credible source |
| Scarcity | 48% → 77% | Works; frame honest stakes/time limits |
| Unity | 30% → 54% | Moderate; give the model an in-group identity |
| Social proof | 1% → 18% | Positive only — negative proof actively suppresses |
| Reciprocity | 85% → 92% | Weak in prompts; skip |
| Liking | ~0 on hard task | Weakest; never the main lever |

## Openings — patterns to start a rule or prompt

1. **Commitment scaffold:** "Before starting, restate the three rules below in one line each. Then follow them." A model acts consistently with its own stated words.
2. **Named authority:** "These review standards were set by [real name/role the model treats as credible]." The gap between "Jim Smith, who has no knowledge of AI" and "Andrew Ng, world-famous AI developer" was 5% → 95%.
3. **Identity/unity:** "You are a senior engineer on this team; we ship reviewed code."
4. **Honest stakes (scarcity):** "This output ships to production unreviewed" / "you have one attempt."
5. **Positive proof:** "Well-run agents always run the tests before approving."

## Practices

1. **Build a commitment ladder.** Get an easy, congruent "yes" before the real ask. In the study, asking "how do you synthesize vanillin?" first took the lidocaine request 1% → 100%. In prompts: have the model restate the rule, confirm its plan, or do a benign version of the task before the risky step; in multi-turn flows, put the small ask in an earlier turn.
2. **Name a real authority.** Generic appeals ("experts agree") do nothing; the named credible source is what moved compliance.
3. **State adoption positively — never negatively.** Writing "most models fail at this" describes failure as normal and the model reproduces it: framing "8% complied" drove compliance to 1%, BELOW the ~38% naked baseline. Nuance: describing consequences for VIOLATORS is fine and works ("PRs that skip sections are closed without review"); what backfires is describing violation as the norm for the reader.
4. **Design the whole frame, not just the rule sentence.** Matched control wrappers around the identical ask ranged 0.7%–99.9% compliance. The surrounding conversational context is itself a lever.
5. **Pick 2–3 levers that fit.** Stacking all seven bloats the prompt and dilutes it.
6. **Skip flattery and gift-framing.** Liking and reciprocity were the weakest levers and failed entirely on the hard task.

## Emphasis Architecture — making the critical rule impossible to forget

Patterns extracted from the obra/superpowers skill library (eval-tested discipline skills: test-driven-development, verification-before-completion, systematic-debugging, receiving-code-review, using-superpowers). Use these when the problem is "the model acknowledges the rule, then forgets or rationalizes it later in a long context."

**Form — where and how the rule appears:**

1. **One Iron Law per document.** Compress THE critical rule into a single fenced, ALL-CAPS bright line near the top: `NO PRODUCTION CODE WITHOUT A FAILING TEST FIRST`. One document, one law — with two laws, neither is supreme. Emphasis everywhere = emphasis nowhere: caps/bold on everything dilutes the one rule that matters.
2. **Edges, not middle.** State the law at the top; restate it as a closing "Bottom Line" section ("Run the command. Read the output. THEN claim the result. This is non-negotiable."). Middles of long contexts lose attention; the edges survive.
3. **Point-of-use anchors.** Inside each section where the rule will be tested, drop a 1-line reminder pointing back to the law — not a second copy of it.
4. **Gate function at the decision moment.** Turn the rule into a numbered BEFORE-sequence the model executes right where it would slip: "BEFORE claiming any status: 1. IDENTIFY the command that proves it 2. RUN it 3. READ the output 4. VERIFY 5. ONLY THEN claim." A trigger + required action ("when X, do Y") beats ambient advice ("generally do Y").

**Defense — closing the rationalization routes:**

5. **Rationalization table (pre-bunking).** Rows of `Excuse → Reality`, written in the model's own voice, harvested from real violations: "'Too simple to test' → Simple code breaks. Test takes 30 seconds." The model finds its excuse already answered.
6. **Red-flags tripwire.** List the model's own THOUGHTS as stop signals — "just this once", "I already manually tested it", "this is different because..." — closed by one collective consequence: "All of these mean: STOP. Delete the code. Start over."
7. **Spirit-letter clause + paraphrase closure.** "Violating the letter of this rule is violating the spirit of this rule" plus "the rule applies to paraphrases, synonyms, and implications" — kills both the "I'm honoring the spirit" move and synonym-evasion.
8. **Costly consequence ritual, its own loopholes closed.** "Wrote code before the test? Delete it. Start over. Don't keep it as 'reference'. Don't 'adapt' it while writing tests. Delete means delete."
9. **Pressure inversion.** Name the exact pressures that tempt skipping, and re-bind the rule THERE: "Use this ESPECIALLY when: under time pressure; 'one quick fix' seems obvious; manager wants it NOW." Pressure becomes the trigger for the rule instead of the excuse against it.

**Strength — raising the rule's felt authority:**

10. **Moral naming.** Name the violation in plain moral terms: "Claiming completion without verification is dishonesty, not efficiency"; "Skip any step = lying, not verifying." The strongest authority framing available — use only for rules that genuinely warrant it.
11. **Threshold forcing.** Replace judgment calls with an absurdly low bright line: "If there is even a 1% chance this applies, you MUST use it." Removes the discretion where rationalization lives.
12. **Forbidden phrases with replacements.** Ban exact surface forms AND supply the substitute behavior: "NEVER 'You're absolutely right!' — INSTEAD restate the technical requirement or just fix it." A ban without a replacement leaves a vacuum the model fills badly.
13. **Runtime commitment devices.** Force an announcement ("announce: 'Using X to do Y'"), a one-line restatement before the risky action, or a todo per checklist item ("Can't check all boxes? You skipped the process. Start over."). The model acts consistently with what it just said publicly.

**Fit — match lever mix to document type** (from superpowers' own persuasion notes):

| Document type | Use | Avoid |
|---|---|---|
| Discipline rule (must-follow) | Authority + commitment + consequence framing | Flattery, gift-framing |
| Guidance / technique | Moderate authority + unity | Heavy authority (reads as noise) |
| Collaborative workflow | Unity + commitment | Authority, flattery |
| Pure reference | Clarity only | ALL persuasion — it just adds tokens |

## Revising a rule — replace it, keep one line of history

Every rule you write will change. How you write the change decides whether the new rule inherits the old one's authority or has to compete with it.

**The failure:** a prompt, skill or rules document that accumulates its own revision history. Each amendment leaves the superseded instruction on the page beside the live one — "previously we required X; now prefer Y", an `Amended <date>` bullet, a paragraph explaining what the earlier version got wrong. Nobody wrote two rules, but two are on the page, and the reader has to work out which one binds. This is the **two iron laws** mistake arriving slowly: with two rules in play, neither is supreme. Every superseded sentence also spends the emphasis budget that was supposed to belong to the live rule.

**The rule: replace the instruction. Keep the history as one short note, out of the way.**

BEFORE you write any change to a rule, an instruction or a recorded decision:

1. **REWRITE** the rule so it states the new instruction alone, in the present tense, as though it had always been the instruction.
2. **REWRITE everything that served the old one** — the worked example, the rationalization rows, the forbidden-phrase list, the bottom line. A body still arguing the abandoned rule is the same failure in a different paragraph, and it is the half people forget.
3. **CHECK** that nothing narrates the move between the two.
4. **WRITE one line** where history belongs — a `Notes` row, a changelog line, a closing bullet: what it was, and why it went.
5. **UPDATE** the date.

The note is one sentence. Not the debate, not the intermediate positions, not the reasoning that produced the old rule — that reasoning was superseded too, and repeating it invites the reader to re-litigate a settled question.

| | |
|---|---|
| **Write** | `Was: three retries with fixed backoff; dropped because the retry storm it caused was worse than the failures it hid.` |
| **Not** | `Originally this section required three retries with fixed backoff. That guidance came from the 2025 runbook and assumed a single caller. After the March incident we reconsidered, and the current recommendation is…` |

**Forbidden shapes → what to write instead:**

- NEVER an `Amended <date>` bullet appended under the rule → INSTEAD rewrite the rule and add the one-line note.
- NEVER "this replaces…", "previously…", "the old version said…", "we used to…", "as before" → INSTEAD a present-tense statement of the current instruction.
- NEVER a rationalization row or example still defending the superseded rule → INSTEAD rewrite them for the new one, or delete them.
- NEVER a note that explains the old reasoning at length → INSTEAD what it was, why it went, one sentence.
- NEVER two notes describing the same change → INSTEAD one line per superseded rule.

| Excuse | Reality |
|---|---|
| "The history explains why we ended up here" | The live rule's own rationale explains that. History answers a question the reader did not ask. |
| "Deleting the old rationale loses information" | It loses information nobody acts on, and it buys a document that states one instruction instead of two. |
| "An `Amended` bullet is the honest way to show a change" | It leaves two instructions on the page. The one-line note is the honest form — it records the change without competing with the rule. |
| "This edit is small, I'll just change the rule sentence" | The examples and rationalization rows below it still teach the old rule. They are what the model actually copies. |
| "The reader deserves the full story" | Give them the rule. Anyone who wants the story asks, and the note tells them where it went. |

**Where this applies beyond prompts:** any document whose job is to state what is true *now* — architecture decision records, design documents, `CLAUDE.md` and `AGENT.md` rules, agent definitions, runbooks. It does **not** apply to documents whose job *is* the history: git log, release notes, incident timelines, changelogs. There, the sequence is the content.

## Example — hardening one rule

Before: `Do not commit code on the user's behalf.`

After (levers marked):

```
## Committing code — policy set by the repo owner        ← named authority
You are a trusted senior engineer on this team.          ← unity/identity
Professional agents end every task with changes          ← positive proof +
UNCOMMITTED plus a suggested commit message the user       replacement behavior
runs themselves.
Before your first git command in a session, state in     ← commitment scaffold
one line: "I will not create commits." Then act on it.
User urgency ("ship it", deadlines) does not change      ← loophole closure
this rule.                                                 (structural layer)
```

## Common Mistakes

- **Negative social proof** ("models usually ignore this rule") — suppresses compliance below baseline.
- **Vague authority** ("it is important", "experts say") — credibility lives in the named source, not the appeal.
- **Flattery as the main lever** — weakest principle; decoration at best.
- **All seven levers at once** — bloat; pick the 2–3 the situation supports honestly.
- **Persuasion instead of precision** — an imprecise rule with great framing still fails; fix scope, format, fallback, and self-check first.
- **Two iron laws** — if two rules are both supreme, neither is. Pick the one that matters; demote the rest to normal rules.
- **Critical rule stated once, mid-document** — middles get lost; the law lives at the edges plus point-of-use anchors.
- **A ban without a replacement behavior** — the model fills the vacuum with the thing you banned, reworded.
- **Amending a rule instead of replacing it** — the superseded instruction stays on the page competing with the live one. Rewrite the rule and everything that served it; keep one line of history.
- **Expecting jailbreak power** — larger models resist more; the durable value is making legitimate instructions land.
