---
name: coding-js
description: Use when writing or editing code in any language — a new function, a bug fix, a one-line change, a test, a migration, a script, a config file, or a code sample inside a chat answer — and when reviewing, planning, or scaffolding code that someone will write next. If there is even a 1% chance the task produces code, load this before the first line.
---

# Software engineering — the house rules

This skill carries the code rules for every repository Danil works on: signatures, types, exceptions, naming, and member order. It governs the code, not the prose around it.

**Audience**: an agent or engineer about to write or change a line of code.

```
NO FUNCTION TAKES MORE THAN TWO PARAMETERS.
A THIRD INPUT MEANS ONE OPTIONS OBJECT.
```

**Violating the letter of these rules is violating their spirit.** They apply to paraphrases, synonyms, and implications: a "config", a "params bag", and a "context" are all the options object under another name, and a rule about functions is a rule about methods, constructors, and factories too.

## When to load this skill

Load it **before** you write the first line, in every one of these cases:

- You are about to create or edit any source file: application code, tests, scripts, migrations, config.
- You are about to put a code sample in a chat answer, a document, or a plan.
- You are reviewing code, or planning work that ends in code.
- You are scaffolding a package, a module, or a service.

**If there is even a 1% chance the task produces code, load this skill first.** The threshold is that low on purpose: deciding "this change is too small to count" is the failure this rule exists to prevent. A one-line fix counts. A three-line helper counts. A snippet in an answer counts.

Load it **especially** when the change looks trivial, when the user is in a hurry, when the file is already messy, and when you are only "adding one small thing" to an existing function. Those are the moments the rules get skipped, and they are the moments a bad signature enters the codebase.

Before your first code edit in a session, state in one line that you loaded this skill.

## Rule order

1. The repository's own conventions — its `AGENT.md`, `CLAUDE.md`, its existing patterns.
2. This skill, for everything the repository leaves open.

A repository that already does something differently wins inside that repository. Follow its convention consistently, and never migrate its style silently. Every function you write from scratch still follows the rules below.

## Default stack

TypeScript is the default language. React is the default frontend, Nest.js the default backend, for every example, sample, and template.

When the task is in another language, write that language on its own terms. **Do not compare it to JavaScript or React unless the user asks for the comparison.**

## Changing existing code

- Rely on the existing codebase. Reuse the patterns, utilities, and conventions already there.
- Do not introduce a new dependency or an architectural change without being asked.

## Functions

- Use arrow functions for new function declarations.
- Add a short JSDoc description to every new function.
- Prefer the early-exit pattern: handle edge cases and non-primary paths first with early returns, then the main logic at the end of the body.

### Parameters — the two-parameter limit

This is the law at the top of this document, and this is where it gets tested.

A function declares at most two parameters. When a function needs three or more inputs, all of them move into a single `options` parameter: one object with a named, exported type. The options object itself counts as a parameter, so `(id, options)` is the widest signature you may write. Well-designed TypeScript APIs pass one options object, because every extra positional parameter is a breaking change waiting to happen and an unlabelled value at every call site.

**BEFORE you write any signature:**

1. **COUNT** the inputs the function needs.
2. **If the count is one or two** — declare them positionally.
3. **If the count is three or more** — declare an `Options` type, name the parameter `options`, and destructure it in the function body.
4. **If you are adding an input to a function that already has two** — convert the whole signature to an options object and update every call site in the same change.

The example below shows the same function in both forms:

```ts
// Wrong — four positional parameters.
const createUser = (email: string, name: string, role: Role, isActive: boolean) => { /* … */ };
createUser('a@b.com', 'Ann', Role.Admin, true); // the reader sees values, not meanings

// Right — one options object with a named type.
type CreateUserOptions = {
  email: string;
  name: string;
  role: Role;
  isActive: boolean;
};

/** Creates a user record and returns its id. */
const createUser = ({ email, name, role, isActive }: CreateUserOptions): Promise<string> => { /* … */ };
createUser({ email: 'a@b.com', name: 'Ann', role: Role.Admin, isActive: true });
```

Two parameters of the same type — two strings, two numbers, two booleans — read better as an options object as well. Prefer the object there even though the limit allows the positional form.

Two exceptions exist, and nothing else counts as one:

- **Signatures you do not control**: callbacks required by a library or the language, such as `Array.prototype.map` or a React reducer.
- **Existing functions you were not asked to change**: leave their signatures alone, and follow the repository's own convention when you edit around them. Every new function still follows this rule.

These excuses do not survive the rule:

| Excuse | Reality |
|---|---|
| "It is only three parameters" | Three is the violation. The limit is two. |
| "The third one is optional" | Optional parameters count. Defaulted parameters count. |
| "It is a private helper, nobody else calls it" | Private helpers grow parameters fastest. The rule applies to every function. |
| "Callers would have to type braces" | Two braces at the call site buy named arguments and a call order that cannot be got wrong. |
| "The order is obvious here" | The order is obvious to you today. The field names are obvious to everyone forever. |
| "I will refactor it into options later" | Later never arrives, and by then the call sites have multiplied. Write it as options now. |
| "This is a constructor, not a function" | A constructor is a function. So is a method, a factory, and a hook. |
| "I called the third one `config`, so it is already an object" | Then it is one parameter and the first two fold into it. Three inputs, one object. |

## TypeScript

- **Never use `any`.** Find or create an appropriate type. Use `any` only when the user explicitly asks for it.
- **Use `null` as the empty value in new code.** To mark that a value is absent, type it `T | null`, initialize it with `null`, and return `null` — never write or pass `undefined` for that purpose.
- **When the surrounding code already uses `undefined`, keep `undefined` there.** Match the existing signature rather than mixing both conventions in one API.

## Exceptions — reuse the shared error code, never invent one

**The code is shared vocabulary. The name and the message are yours.**

An exception carries three separate things, and only one of them is yours to invent:

| Field | Who owns it | Example |
|---|---|---|
| `code` | The shared vocabulary. **Always an existing value.** | `ErrorCodes.E_NOT_FOUND` |
| `name` | This exception alone. It is the identity Sentry groups on and a reader sees. | `E_SUMSUB_APPLICANT_NOT_FOUND` |
| `message` | This exception alone. A template with `%s` placeholders, naming the value that was wrong. | `'Sumsub holds no applicant for tenant customer %s.'` |

Defining a personal exception is normal and encouraged: a distinct `name`, a message template that names the actual failure, its own HTTP status, its own typed metadata. **Defining a personal `code` is not.** One code per exception destroys the only field a caller can branch on and an on-call engineer can filter by — a hundred exceptions become a hundred codes that each match one throw site.

In Payment Nexus the vocabulary is `ErrorCodes` from `@pn/utils/exceptions`. Read the list at the version the package is pinned to before you write any exception, because its contents differ between versions. In another codebase, find its equivalent list first; a codebase with no shared list is the one case where you propose one.

**BEFORE you write any exception:**

1. **NAME** the failure in one sentence.
2. **READ** the shared code list and find the closest match.
3. **If a code covers the failure at 50% or better — USE it. Do not ask.** A code that is "not quite exact" is still the right code; that is what a shared vocabulary is.
4. **GIVE** the exception its own `name` and its own message template, so nothing specific is lost by sharing the code.
5. **Only if no code reaches 50% — STOP and ask the user.** A new code is added to the shared library, agreed with the user, never invented inside a consuming package.

These excuses do not survive the rule:

| Excuse | Reality |
|---|---|
| "My failure is specific, so it needs a specific code" | Specificity lives in `name` and `message`. The code says which *kind* of failure it is. |
| "`E_NOT_FOUND` loses the fact that it was a Sumsub applicant" | `name: 'E_SUMSUB_APPLICANT_NOT_FOUND'` keeps it, and the message names the id. |
| "No code fits exactly" | Exactly is not the bar. 50% is. Take the closest one. |
| "I'll add just one new code, it is cheap" | The next author reads your file as the precedent and adds one too. Ask, or reuse. |
| "The old code in this file already did it per-exception" | That is the thing being fixed, not a convention to follow. |

## Naming

- No single-letter variable names. Use descriptive names — `index`, `item`, `count`, never `i`, `x`, `n`.
- Follow clean-code naming: intention-revealing names, and no abbreviations unless they are widely understood.

## Class member ordering

Variables, then constructor, then methods. Each group in this order:

1. Static
2. Private
3. Public

For methods specifically: static → private → public getters and setters → public.

## Red flags — thoughts that mean stop

- "This change is too small for the house rules."
- "Three parameters reads fine here."
- "I will add the options object in a follow-up."
- "This helper is private, so the signature does not matter."
- "`any` is faster here, I will type it properly later."
- "This value is missing, so `undefined` is fine."
- "No error code fits, I will define one for this package."
- "The file already breaks these rules, so one more line does not matter."
- "It is a snippet in an answer, not real code."

**All of these mean: STOP.** Re-read the rule above, and follow it. Where a rule genuinely cannot apply, say so in one line and name which one — never skip it silently.

## Bottom line

No function takes more than two parameters; a third input means one options object with a named type. Arrow functions, a JSDoc line, early exits. No `any`, and `null` for absence in new code. Reuse the shared error code and put your specificity in the `name` and the `message`. Descriptive names, and class members ordered static → private → public.

The repository's own convention outranks this skill inside that repository. Nothing else does.
