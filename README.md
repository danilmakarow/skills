# dani skills

Skills for coding agents, written by Danil Makarov. Installing this
repository gives an agent every skill in it under the `dani:` prefix —
`dani:doc-style`, `dani:swe`, and so on.

A **skill** is a Markdown file an agent loads on demand: a set of rules for
one kind of work, such as writing documentation or designing a service. The
agent reads the skill's description, decides the skill applies, and follows
it. A **plugin** is a directory of skills with a name; the name becomes the
prefix. A **marketplace** is the catalogue a harness installs a plugin from,
and this repository is its own marketplace.

**Audience**: anyone running Claude Code, Codex, or Pi who wants these
skills. **Non-scope**: how to write a skill — see
[Claude Code plugin documentation](https://docs.claude.com/en/docs/claude-code/plugins).

## Status

Version 0.2.0, eight skills. Last reviewed 2026-08-26. Maintained by Danil Makarov
([@danilmakarow](https://github.com/danilmakarow)). MIT licensed.

## Skills

Eight skills, each loading under the `dani:` prefix:

| Skill | What it governs |
|---|---|
| `dani:writing-style` | The sentences: words, active voice, paragraphs, lists, tone. Google's Technical Writing courses and style guide |
| `dani:writing-structure` | Which documents exist, what belongs in each, and in what order. Google's docguide and SWE at Google chapter 10 |
| `dani:coding-js` | Writing and reviewing code: stack defaults, naming, error handling, function shape |
| `dani:explaining-by-altitude` | Explaining a system top down — the general idea first, then layer by layer |
| `dani:writing-authoritative-prompts` | Writing prompts, agent instructions, and rules a model does not negotiate away |
| `dani:making-packages-ai-readable` | Making an npm or TypeScript package consumable by coding agents |
| `dani:using-vault` | Reading a specification vault before answering a question about the systems it describes |
| `dani:developing-with-workflow` | Executing an approved feature plan through three agent layers: a CTO session, one team lead per stage, and implement–review–fix worker triads |

## Install

For Claude Code, add this repository as a marketplace, then install the
plugin:

```bash
claude plugin marketplace add danilmakarow/skills
claude plugin install dani@dani-skills
```

Restart Claude Code. The skills then appear as `dani:<name>`.

For Codex, add two blocks to `~/.codex/config.toml` and restart Codex:

```toml
[marketplaces.dani-skills]
source_type = "git"
source = "https://github.com/danilmakarow/skills.git"

[plugins."dani@dani-skills"]
enabled = true
```

For Pi, clone the repository and add its `skills/` directory to the `skills`
array in `~/.pi/agent/settings.json`. Pi reads the directory live and has no
prefix, so the skills appear under their bare names.

## Update

```bash
claude plugin marketplace update dani-skills
claude plugin update dani@dani-skills
```

## Working on this repository

Each skill is one directory under `skills/`, holding a `SKILL.md` and any
reference files it needs. The plugin manifest does not list them; the
harness discovers every directory under `skills/`.

After editing a skill, ship it to all three harnesses on this machine with
one command:

```bash
./ship
```

The script bumps the patch version, refreshes the marketplace, updates the
installed plugin, and registers the directory with Codex and Pi if it is not
registered yet. Run `./ship --dry-run` to see what it would do, `./ship
--status` to see where the plugin currently stands, and `./ship --help` for
every flag.

The version bump is not cosmetic. `claude plugin install` copies the files
into `~/.claude/plugins/cache/`, and `claude plugin update` copies again
only when the version changes. Editing a skill without bumping the version
leaves the installed copy stale, which is why `./ship` bumps by default.

Two manifests carry the version and must agree: `.claude-plugin/plugin.json`
and `.claude-plugin/marketplace.json`. The ship script keeps them in sync
and refuses to run when they disagree.

Check the manifests before pushing:

```bash
claude plugin validate . --strict
```
