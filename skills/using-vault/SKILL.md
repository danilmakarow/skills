---
name: using-vault
description: Use when answering any question about Danil's projects, architecture, product, or past decisions; when researching, planning, or scoping any work; and before writing code for any of his projects. His Obsidian vault holds the specifications the code and the web are supposed to implement, so it outranks both. If there is even a 1% chance the vault covers the topic, load this first and search before answering.
---

# The vault — Danil's specifications

This machine runs Obsidian. The vault is where Danil writes his technical specifications, his product specifications, and his project documentation. He wrote it himself, and it records what he decided and why.

**On any question about his projects, his architecture, or his product, the vault outranks your training data, the repository, and the web — it is the specification those other sources are supposed to implement.**

```
SEARCH THE VAULT BEFORE YOU ANSWER.
NAME THE NOTES YOU USED, OR SAY YOU FOUND NONE.
```

**Audience**: an agent about to answer a question, plan an approach, or write code on any of Danil's projects.

| Fact | Value |
|------|-------|
| Vault name | `Dani` |
| Vault path | `/Users/danil/obsidian/Dani` |
| Size | 77 notes across 16 folders, as of 2026-08-13 |
| MCP server | `obsidian` (mcpvault) — tools named `mcp__obsidian__*` |
| CLI binary | `/usr/local/bin/obsidian`, on `PATH` as `obsidian` |

## The gate — run this before you answer

**BEFORE you answer a question, plan an approach, or write code on any task:**

1. **IDENTIFY** two or three terms the topic would appear under in the vault. Danil's wording and the note's wording often differ, so vary the terms.
2. **SEARCH** each term — `mcp__obsidian__search_notes`.
3. **READ** every note that matched — `mcp__obsidian__read_note`.
4. **THEN** answer, and name the notes you used.
5. **If nothing matched, say so in your answer** — "nothing in the vault on this" is a real, useful answer.

Step 5 is not optional. Reporting what you found — including finding nothing — is what makes the search real. Silence about having looked reads as never having looked.

**If there is even a 1% chance the vault holds something on the topic, you MUST search it.** That threshold exists to remove the judgment call, because the judgment call is where the search gets skipped.

Search **especially** when you are confident you already know the answer, when the task looks purely mechanical, when you have already found the answer in the repository, and when the user is in a hurry. Those are the moments the vault gets skipped, and they are the moments Danil's own decision is most likely to contradict the obvious answer.

## The one exemption

Danil can tell you to skip the vault. Nothing else exempts you. You do not grant yourself an exemption because the task seems small, because the topic seems unrelated, because you already searched the code, or because you are short on context. If he has not said to skip it, the gate above runs.

## What is in it

The vault holds the specifications and research behind the work, not diary entries. It has three top-level areas:

| Area | What it holds |
|---|---|
| `Nexus/` | The payment platform: PSP and CRM adapter specifications, checkout flow, reconciliation, webhooks, core behaviour, VIBAN. |
| `Lanko/` | The Ukrainian legal-technology product: КЕП (qualified electronic signature) research, legal grounding, integration reports. **These notes are written in Ukrainian — search Ukrainian terms as well as English ones.** |
| `Engineering/` | Cross-project engineering notes: `Documentation/` (the approved ADR and plan shapes), `Agents/`, `Patterns/`, `Reliability/`. |

## How to read the vault

Prefer the MCP server. It works whether or not the Obsidian app is running, and its search ranks results by relevance instead of listing every file containing the term.

| Need | Tool |
|------|------|
| Ranked full-text search | `mcp__obsidian__search_notes` |
| Read one note / several notes | `mcp__obsidian__read_note`, `mcp__obsidian__read_multiple_notes` |
| Read part of a long note | `mcp__obsidian__read_note_lines`, `mcp__obsidian__get_note_outline` |
| Browse structure | `mcp__obsidian__list_directory`, `mcp__obsidian__get_vault_stats` |
| Tags and frontmatter | `mcp__obsidian__list_all_tags`, `mcp__obsidian__get_frontmatter` |

A few notes are long enough that `read_note` exceeds the token limit and returns a file path instead. Read the outline first, or slice the file by character range with a shell command — do not abandon the note.

Four features live only in the CLI, because they need the running app: `obsidian backlinks file="Note"` (what links here), `obsidian links file="Note"` (what this links to), `obsidian daily:read` / `daily:append`, and the template commands. `obsidian help` prints the full list.

**CLI syntax — the thing that breaks first: every parameter is `key=value`, and there are no positional arguments.** `obsidian search "payment adapter"` fails with `Missing required parameter: query=<text>`; the correct form is `obsidian search query="payment adapter"`. Check this first whenever a CLI command errors. `file=` resolves by note name the way a `[[wikilink]]` does, `path=` takes an exact path like `folder/note.md`, and `\n` makes a newline inside `content=`.

If both the MCP server and the CLI fail, the vault is a plain folder of Markdown files — use `Grep` and `Read` directly, and tell Danil you fell back, because backlinks, the tag index, and daily-note resolution stop working that way.

## Writing to the vault

These notes are not in git. A bad write is unrecoverable.

- **Never write unless Danil asked you to.** Reading is free. Writing is not.
- **Never delete, move, or overwrite an existing note without showing him what will be lost and getting a yes.**
- Asked to save something, write it and report the exact file path. Printing the text in chat is not saving it.
- Do not pull the whole vault into context. Search first, read only what matched.

## When the vault and the code disagree

Surface the disagreement and ask which one binds. Never pick one silently, and never assume the newer file wins — the vault records what was decided, the code records what was built, and the gap between them is the thing Danil needs to see.

## Red flags — thoughts that mean you are about to skip the gate

- "I already know this codebase."
- "This is a code question, notes are not relevant."
- "I already searched the repo and the web."
- "This task is too small to need a vault search."
- "There is probably nothing in there about this."
- "I searched last time in this session, that covers it."

**All of these mean: STOP. Run the search.** One search costs a second; contradicting his own written specification costs him a wrong implementation.

## Excuses that do not survive this rule

| Excuse | Reality |
|--------|---------|
| "I already know the answer" | You know the topic. You do not know what Danil specified about it. Those are different facts, and his specification is the one that governs. |
| "This is a code question, notes are not relevant" | The specifications and the settled decisions live in the vault. The code is the attempt to implement them. |
| "I already searched the repo and the web" | Those are different places. The vault is a third one, and it is the authoritative one for his projects. |
| "The repo and the vault disagree, so the code must be current" | Surface the disagreement and ask. Never silently pick one. |
| "Nothing turned up, so there is nothing to report" | Say you searched and found nothing. An unreported search is indistinguishable from a skipped one. |
| "The task did not mention Obsidian" | The rule is not triggered by the request mentioning it. Only an explicit instruction to skip turns it off. |
| "Obsidian may not be running" | The MCP server works with the app closed. Run it. If it fails, use `Grep` on the folder. |
| "The note was too long to read" | Read its outline, or slice it. A note you could not open is not a note you searched. |

## Bottom line

Search the vault, read what matched, then answer — and name the notes, or say you found none. Two or three search terms, because his wording and the note's wording differ. Write to it only when he asks. The only way out is Danil telling you to skip it.
