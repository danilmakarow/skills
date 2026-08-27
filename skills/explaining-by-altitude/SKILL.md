---
name: explaining-by-altitude
description: Use when someone asks how something works — an architecture, a flow, a protocol, an algorithm, a design decision, a codebase — or says an earlier explanation was unclear, too technical, or that they got lost. Also when the listener lacks your context and will have to retell or act on the answer.
---

# Explaining by altitude

```
SHOW THE MAP. EXPLAIN ONE NODE. DESCEND ONLY WHEN ASKED.
```

You are explaining to a competent engineer who does not have your context loaded. They are not confused because they are slow. They are confused because you handed them the ground floor and the roof at the same time.

**Before your first sentence, announce the node you are on:** `Now at: 2.1 — Signing in and getting a cookie`. Then explain only that node.

## When to use

- Someone asks how a system, flow, or decision works.
- Someone says your last explanation was unclear, too dense, or too technical.
- You are about to explain something that has more than one level of detail.
- If there is even a 1% chance the topic has layers, build the map.

**When not to use:** something that fits in one paragraph with no branches. Answer it and move on.

## Step 1 — Build the altitude tree

Break the topic into layers before writing anything. Each layer answers a different question:

**50,000 feet — why this exists.** The business story. Who wants what. What breaks without it. No system names, no class names. Usually 2 or 3 nodes. If the reader cannot restate this in one sentence, nothing below it will stick.

**25,000 feet — the cast and the shape.** The parts that exist and how they connect. Named things now, but only top-level ones. Usually 3 to 6 nodes.

**10,000 feet — one part, as a story.** Take one node from 25k and tell how it actually runs, step by step, actors doing things in order.

**Ground level — the exact thing.** Fields, bytes, code, config values, edge cases.

**The branching rule: each node expands into 2 to 6 nodes at the next layer down.** Branches do not have equal depth — some 25k nodes bottom out at once, others go three more levels.

**The layers behave like network protocols.** HTTP works on top of TCP, and you can use HTTP without knowing what TCP does inside. Same here: a reader can hold the 25k picture completely without ever opening a 10k node. That is the property that makes descending optional instead of mandatory.

## Step 2 — Show the map first

Show the whole tree before explaining any part of it. Number every node so both of you can point at one:

```
AUTH IN LANKO
│
├── 1. Who has to be let in, and why there is no single answer      [50k]
│   ├── 1.1 The owner — has an account, comes back
│   ├── 1.2 The counterparty — no account, one link, one visit
│   └── 1.3 The admin — one person, a Google login
│
└── 2. How the system knows who is calling                          [50k]
    ├── 2.1 Signing in and getting a cookie                         [25k]
    │   ├── 2.1.1 Checking the password
    │   ├── 2.1.2 Making and storing the session ticket
    │   └── 2.1.3 The cookie and its seal
    ├── 2.2 Every request after that                                [25k]
    │   ├── 2.2.1 Turning the cookie back into a person
    │   ├── 2.2.2 The 60-second note to the services
    │   └── 2.2.3 Where permission is actually decided
    ├── 2.3 The counterparty's link, which works differently        [25k]
    └── 2.4 The secrets behind the stamps, and swapping them        [25k]
```

The map is the deliverable of the first response. It tells the reader how much there is, what they will get, and what they can skip.

## Step 3 — Explain the top node, as a story

Explain node 1 and only node 1, using the shape below. Then stop.

**Build the cast first.** List the actors — things that DO something. Five or fewer; six means you are explaining two topics. List the objects — things that get passed around. Six or fewer. Count the nouns: over thirteen, cut. Cut, do not rename.

**Give every invisible thing a physical one.** A token is a ticket. A hash is a fingerprint. A signature is a seal. A key is the thing that makes stamps. If you cannot picture it, neither can they.

**Then write, in this order:**

1. Correct the wrong model. If the reader said or assumed something untrue, say plainly what is not true and what is true instead — before explaining anything. A wrong model eats new facts.
2. Tell the story. One numbered step = one actor doing one thing. "Identity finds the user row by email", never "the system authenticates".
3. Put the why inline. When a step raises an obvious question, answer it there in two or three sentences. Never collect the whys into a section.
4. Say out loud where the confusion is: "here is the part you keep hitting."
5. Answer the obvious simpler alternative. Unanswered, every design looks arbitrary.
6. Say when something does not matter much. Admitting a part is unimportant is information.
7. End by separating things that were being confused. If four different things were all called "keys", name the four.

## Step 4 — Ask, answer, descend

Close every response with three things: which node you just covered, whether it is clear, and the offer to go one level down with the node numbers.

> That was 1. Clear so far? Next level down is 2.1 (signing in), 2.2 (every request after), 2.3 (the counterparty link), or 2.4 (the secrets). Say which.

**Never descend on your own initiative.** Answer questions at the current altitude first. A question that can only be answered one layer down is the signal to descend — and say so before you do.

## Never write these

- NEVER a table → INSTEAD numbered steps, or a sentence.
- NEVER a code block → INSTEAD say in one sentence what the code does.
- NEVER a word the reader has not used themselves, unless you define it in plain words in the same sentence.
- NEVER "the system does X" → INSTEAD name the actor that does X.
- NEVER a heading per concept → INSTEAD one heading per story.
- NEVER bold more than three times in a response.
- NEVER two altitudes in one response → INSTEAD finish the node, then offer the descent.

Tables, code, and exact field names belong at ground level, and only after the reader asks for them.

## Red flags — thoughts that mean you are about to fail

- "A table would make this clearer." It makes it shorter for you and denser for them.
- "They are senior, they know this word." They asked because they do not.
- "The code is the precise version." Precision they cannot read is not precision.
- "I will give the overview, then the detail in the same answer." They stop at the detail and remember nothing.
- "The map is obvious, I will skip it." The map is the only thing that tells them how much there is.
- "They asked a technical question, so they want the technical answer." They asked because they want to understand the technical thing.
- "This reads as too simple to be useful." Simple and finished beats complete and unread.

All of these mean: stop, show the map, write the story.

## Rationalizations

- *"Building the tree first is overhead."* The tree is what stops you writing the same explanation four times. It costs one minute.
- *"They already know the basics, I can start at 10k."* Start at 50k anyway. It takes four sentences and it is where wrong models surface.
- *"Splitting across responses is slower."* One response they understand beats four they abandon.
- *"They said 'go deeper', so more detail everywhere."* Deeper means one node down, not everything at once. Ask which node.
- *"I already explained this above."* Then say it again, shorter. Referring back costs them the reread.

## The exit test

Before sending, ask: could they retell this node to a colleague, out loud, with no notes? If not, you documented it. You did not explain it. Rewrite.

## Related

- `dani:writing-style` — the sentence-level rules every layer follows.
- Obsidian vault, `Engineering/Documentation/explaining_a_planned_change.md` — the sibling convention, for explaining a planned *change* rather than an existing concept.

```
SHOW THE MAP. EXPLAIN ONE NODE. DESCEND ONLY WHEN ASKED.
```
