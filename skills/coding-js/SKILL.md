---
name: coding-js
description: "MANDATORY before any code is written, in any language, in any file, at any time. Load it when the task will produce code — a new function, a bug fix, a one-line change, a test, a migration, a script, a config file, a code sample inside a chat answer — and when reviewing, planning, or scaffolding code that someone will write next. If there is even a 1% chance the task produces code, load this before the first line and read it to the end. Not one line of code is written without this skill in context; code produced without it does not meet the bar and gets rewritten."
last_reviewed: 2026-09-06
---

# The house rules for code

These are the code rules for every line an agent writes: names, comments, values, types, statements, classes, functions, patterns, and tests. The repository owner set them; they are not a style preference an agent weighs against its own. They govern the code, not the prose around it.

**Audience**: an agent or engineer about to write or change a line of code.

```
NOT ONE LINE OF CODE OUTSIDE THESE RULES.
READ EVERY SECTION BEFORE THE FIRST LINE. FOLLOW EVERY RULE IN IT.
```

**Violating the letter of these rules is violating their spirit.** They apply to paraphrases, synonyms, and implications: a "config", a "params bag", and a "context" are all the options object under another name; a rule about functions is a rule about methods, constructors, factories, and hooks too; a rule about `if` is a rule about `else if`; a rule about a variable is a rule about a property, a parameter, and a destructured field.

## This skill is not optional

An agent that writes code on this machine has read this file to the end, in this session, before its first line. Not the description. Not the headings. Not the half it remembers from last time. Every section, because every section holds a rule that gets tested in ordinary code, and the section you skipped is the one your next line breaks.

**Code that breaks these rules is not a shortcut.** It is the worst work an agent can hand over: it gets deleted and written again by someone who read the rules, so the time was spent twice and the trust once. An agent that read the rules and wrote against them anyway did something worse than not knowing them. There is no version of "I followed most of it" that counts as following it.

**The threshold is 1%.** If there is even a 1% chance the task produces code, this skill is in context first. A one-line fix counts. A three-line helper counts. A snippet inside a chat answer counts. A test counts. A migration, a script, a config file, a plan that shows code someone will write next: all count. Deciding "this change is too small to count" is the failure this rule exists to prevent, and it is never your call.

**Load it especially** when the change looks trivial, when the user is in a hurry, when the file is already messy, when the deadline is close, when a reviewer already approved the approach, and when you are only "adding one small thing" to an existing function. Those are the moments the rules get skipped, and they are the moments a bad name, a bare string, or a fourth parameter enters the codebase for good.

**BEFORE your first code edit in a session:**

1. **READ** this file to the end.
2. **STATE** in one line, to the user, that you loaded this coding skill and will write to it.
3. **CHECK** each line you write against the topic it belongs to, as you write it, not after.
4. **Where a rule genuinely cannot apply**, say so in one line and name the rule. Never skip one silently.

**Precedence.** Where another style skill or style guide disagrees with this one, this one wins. A guide that allows `e` and `i` in short callbacks, `undefined` for empty primitives, or brace-free returns grants nothing inside this skill's scope; those permissions do not exist here.

## 1. Names

**A name says what the thing holds or does, and why it exists.** `elapsedTimeInDays`, not `days`, not `d`. If a name needs a comment to be understood, the name is wrong; fix the name, not the comment.

1. **Full words, at least three letters, every time.** `index`, `rowIndex`, `event`, `error`, `item`, `count`, `value`, `user`, `response`, `request`, `config`, `context`. No single letters, no two-letter names, and no abbreviations, including in a two-line callback and a loop body. The only short form allowed is a loop index of three or more letters, such as `idx`, inside a body of three lines or fewer. Widely understood units and identifiers stay: `id`, `url`, `timeoutMs`, `sizeBytes`. Framework-mandated names in signatures you do not control (`req`, `res` in an Express handler) stay as the framework names them.

   | Wrong | Right |
   |---|---|
   | `i`, `j`, `k` | `index`, `rowIndex`, `columnIndex` |
   | `e`, `err` | `event`, `error` |
   | `x`, `n`, `cnt`, `val` | `item`, `count`, `value` |
   | `usr`, `res`, `req`, `cfg`, `ctx` | `user`, `response`, `request`, `config`, `context` |
   | `items.map((i) => i.id)` | `items.map((item) => item.id)` |

2. **Verbs for functions, nouns for classes and variables.** `fetchUser()`, `User`, `userCount`. A class is never `Manager`, `Processor`, `Handler`, `Data`, or `Info`; those words say nothing about what the class holds. `InvoiceLedger`, not `InvoiceManager`.

3. **Booleans read as a question.** `isActive`, `hasChildren`, `canRetry`, `shouldSendEmail`. `enabled` alone is ambiguous; `isEnabled` is not.

4. **Length matches scope.** A field read across a class or a module gets its full name. A name that lives for three lines can be shorter, never shorter than three letters, never a letter.

5. **Pronounceable and searchable.** `generationTimestamp`, not `genymdhms`. A bare number cannot be grepped: name it. `MAX_RETRIES = 7`, then `MAX_RETRIES` everywhere it is used.

6. **No misleading names, no noise names.** `accountList` must be a list. `theUser`, `userData`, `userInfo`, `userObject` add nothing over `user`. No `a`/`the` prefixes, no type prefixes (`strName`, `arrUsers`), no `I` on interfaces. Names carry meaning, not type: `users`, not `userArray`; `isActive`, not `activeFlag`.

7. **Names differ by meaning, not by spelling.** `copyChars(source, destination)`, not `copyChars(a1, a2)`. If two names differ only by a suffix, one of them is misnamed.

8. **Vocabulary from the domain first, the solution second.** Use the business terms the reader already knows: `invoice`, `ledger`, `tenant`, `settlement`. Reach for computer-science terms (`visitor`, `queue`, `registry`) only when no domain word exists.

9. **Context comes from structure, not prefixes.** `Address.street`, not `addrStreet`. Put a name inside the class, module, or function that supplies its context, and drop the repeated prefix.

| Excuse | Reality |
|---|---|
| "`i` is fine in a two-line callback" | It is a letter, and letters are banned. `index` costs four keystrokes and reads as a word. |
| "`ctx` is a well-known abbreviation" | Well-known to you. `context` is known to everyone. |
| "The type prefix helps the reader" | The type annotation helps the reader. The prefix is noise that goes stale. |
| "`UserManager` is what the codebase calls it" | Then that class exists already and you are not naming it. A new class gets a noun that says what it holds. |

## 2. Comments

**Code explains itself; the JSDoc line states the responsibility; inline comments are rare.** The code is self-descriptive through its names and structure, so it never needs a comment to be followed. On top of that, every function, method, class, class property, and exported variable carries one short JSDoc description: the 50,000-feet view of what it is for.

1. **Every function, method, and class has a JSDoc description.** One sentence, in the JSDoc block above it, saying what it returns or, when it returns nothing, what it does or mutates.

   ```ts
   /**
    * Returns the account balance for the provided tenant.
    */
   async readBalance(query: LockingTenantScopedQuery): Promise<{ balance: number; floor: number }> {
   ```

2. **Every class property has a JSDoc line.** `/** Holds the mapping between queue name and queue instance. */` Local variables have no comment by default. A variable whose content is not obvious from its name and its assignment (a field-mapping table, a hand-built lookup) may have one. An exported variable always has a JSDoc description of its contents.

3. **The description says what it returns, or what it does.** "Returns the account balance for the provided tenant." "Deletes every user whose invitation expired without a completed signup." Never "This function is used to…", never a restatement of the name.

4. **One sentence.** A longer description is allowed only for a function of 100 lines or more with several steps, and it stays a description, not a narrative.

5. **Never reference a plan, a question, a step, or a ticket tag.** No `Q8`, no `Step 8f`, no `B8`, no `see plan section 3`. The reader has never seen the plan, and the tag is stale the week after. This is an anti-pattern: `// Step B8: this module applies its own rules INSIDE the transaction`. Write what the code does, in the code's own terms, or write nothing.

6. **Inline comments are omitted by default.** Two exceptions, and nothing else counts as one:

   - **A non-obvious operation whose reason is outside the code.** State the reason and the consequence of changing it:

     ```ts
     agreement_id: command.agreementId,
     round_number: command.roundNumber,
     // Required by the vendor, verified end-to-end. Removing it makes the vendor reject the charge as unfunded.
     charge_state: 'open',
     correlation_id: command.correlationId,
     ```

   - **One-line step markers in a long multi-step function.** Welcome, and kept to one line each:

     ```ts
     // Step 1: Load all expired invitation tokens with their users.
     const expiredInvitationTokens = await this.userTokenDatabaseService.findExpiredInvitationTokensWithUsers();

     // Step 2: Keep the users whose signup is incomplete, once each.
     const incompleteUsers = expiredInvitationTokens
       .filter((token) => !token.user.isSignupCompleted)
       .map((token) => token.user);
     const uniqueIncompleteUsers = Array.from(new Map(incompleteUsers.map((user) => [user.id, user])).values());

     // Step 3: Check each user for non-expired invitation tokens.
     const userIdsToDelete: number[] = [];
     ```

7. **No comment at the top of a file.** The file name and its contents say what it is. No banner, no author, no description block, no license header unless the repository already carries one on every file.

| Excuse | Reality |
|---|---|
| "The JSDoc just repeats the function name" | Then the sentence says what it returns and for whom, which the name does not. |
| "A comment explaining this block is helpful" | A name explaining this block is helpful. Extract the block or rename the variables, then delete the comment. |
| "The step tag ties the code to the plan" | The plan is gone in a month. The code is not. Describe the step, not its number. |
| "The property is obvious, no JSDoc needed" | Every property gets a line. Obvious to the author is not obvious to the reader. |

## 3. Values

1. **`null` for absence. `undefined` is JavaScript's to return, never yours.** To mark that a value is absent, type it `T | null`, initialize it with `null`, and return `null`. Never write, pass, or return `undefined` for that purpose. When the surrounding API already uses `undefined` for absence, match that API inside it rather than mixing the two in one signature; every new API uses `null`.

2. **Strings are constants.** A string that means something in the program (a status, a kind, a key, a queue name, an event name) lives in a `const` object declared `as const`, and the code reads the constant. Prefer `const STATUS = { COMPLETED: 'completed', NEW: 'new' } as const` over an `enum`. Bare string literals are for error messages and log messages only.

   ```ts
   // Wrong — a bare literal with a meaning; a typo compiles.
   if (ticket.status === 'completd') { /* … */ }

   // Right — the constant carries the meaning and the type.
   const TICKET_STATUS = { COMPLETED: 'completed', NEW: 'new' } as const;
   type TicketStatus = (typeof TICKET_STATUS)[keyof typeof TICKET_STATUS];
   if (ticket.status === TICKET_STATUS.COMPLETED) { /* … */ }
   ```

3. **Numbers are checked at the boundary.** Every number that enters from outside the program (a request body, a query string, an environment variable, a vendor response, a parsed file) passes `Number.isFinite` once at that boundary and is rejected there when it fails. `NaN`, `Infinity`, and `'12'` never travel further in. Inside the boundary the number is trusted and not re-checked.

| Excuse | Reality |
|---|---|
| "`undefined` is what optional chaining gives me" | JavaScript gave it to you. You normalize it to `null` before it leaves your function. |
| "It is one string used once" | Once becomes twice, and the second copy has the typo. Name it. |
| "The number came from our own database" | The database is outside the program. It crosses a boundary and gets checked. |

## 4. TypeScript

**Good typing is the first step of readable code.** A value with a real type needs no cast, no `unknown`, and no runtime guessing later.

1. **Never `any`.** Find or create the right type. `any` appears only when the user asks for it by name.

2. **No `as` and no `<T>` casts.** A cast tells the compiler to stop checking, and the bug it hides surfaces at runtime. Give the value its type where it is created, or narrow it with a runtime check and then bind it to a new variable with the proper type.

   ```ts
   // Wrong — the cast invents a shape the compiler never verified.
   return (error as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode === 404;

   // Right — a runtime guard, then a properly typed variable.
   if (!hasAwsMetadata(error)) {
     return false;
   }
   const errorWithMetadata: ErrorWithMetadata = error;
   return errorWithMetadata.$metadata.httpStatusCode === 404;
   ```

3. **Type arguments over `unknown` and casts.** When a function's output type depends on its input, say so with a generic parameter, and let the compiler carry the type through.

   ```ts
   // Wrong — two casts, and the caller gets `unknown` back.
   const readSnapshotField = (
     snapshot: TicketAttributes,
     key: keyof TicketAttributes,
   ): { present: false; value: undefined } | { present: true; value: unknown } => {
     const propertyKey = key as string;
     if (!Object.prototype.hasOwnProperty.call(snapshot, propertyKey)) return { present: false, value: undefined };
     const value = (snapshot as Record<string, unknown>)[propertyKey];
     if (value === undefined) return { present: false, value: undefined };
     return { present: true, value };
   };

   // Right — one type argument, a named return type, no casts, the caller gets the field's real type.
   const readSnapshotField = <Key extends keyof TicketAttributes>(
     snapshot: TicketAttributes,
     key: Key,
   ): SnapshotField<TicketAttributes[Key]> => {
     if (!Object.prototype.hasOwnProperty.call(snapshot, key)) {
       return { present: false, value: null };
     }
     const value = snapshot[key];
     if (value === undefined) {
       return { present: false, value: null };
     }
     return { present: true, value };
   };
   ```

4. **Every function declares its return type, and it is never `unknown`.** A named type for anything that is not a primitive. `Promise<TicketSnapshot | null>`, not an inferred blob and not `Promise<unknown>`.

| Excuse | Reality |
|---|---|
| "The cast is safe here, I checked" | Then write the check as code, and the cast is not needed. |
| "`unknown` is the honest type for a caught error" | At the catch site, yes. One guard later it has a real type, and that is the type you write. |
| "Typing this properly needs a generic and that is complex" | A generic is one line. The `unknown` it replaces costs a cast at every call site forever. |
| "I will type it properly later" | Later is a different agent who does not know the shape. Type it now. |

## 5. Statements and operators

1. **Never nest a conditional operator.** A ternary holds one condition and two plain values. When a branch needs another condition, store the first result in a named variable, or replace the whole expression with early-exit `if` blocks or a lookup object.

   ```ts
   // Wrong — nested ternary.
   const label = isAdmin ? 'Admin' : isEditor ? 'Editor' : 'Viewer';

   // Right — early exits in a named function.
   /** Returns the display label for a user's role. */
   const getRoleLabel = ({ isAdmin, isEditor }: RoleFlags): string => {
     if (isAdmin) {
       return 'Admin';
     }
     if (isEditor) {
       return 'Editor';
     }
     return 'Viewer';
   };
   ```

2. **Type checks go through a helper.** `isString(value)`, `isNumber(value)`, `isRecord(value)`, not `typeof value === 'string'` inline. Use the repository's existing helpers; add one only when the same check appears in two places or more.

3. **Braces on exits, none elsewhere.** An `if` whose body is a `return` or a `throw` always uses a block on its own lines. An `if` whose body is any other single statement never uses braces. There is no third form.

   ```ts
   // Wrong — single-line return.
   if (!user) return null;

   // Right — an exit gets a block.
   if (!user) {
     return null;
   }
   if (user.isBanned) {
     throw new ForbiddenException(['User %s is banned.'], user.id);
   }

   // Right — a non-exit one-liner stays brace-free.
   if (isVerbose) logger.debug('Loading user', { userId });
   ```

4. **Many equality checks on one value are a `switch`.** Two or more `else if` branches comparing the same value become a `switch` on that value.

   ```ts
   // Wrong
   if (status === TICKET_STATUS.COMPLETED) { /* … */ } else if (status === TICKET_STATUS.NEW) { /* … */ }

   // Right
   switch (status) {
     case TICKET_STATUS.COMPLETED: /* … */ break;
     case TICKET_STATUS.NEW: /* … */ break;
   }
   ```

5. **A `switch` that produces a value is wrapped in an IIFE.** Never declare an empty `let` and fill it in the cases. The immediately invoked function returns from each case, and the result binds to a `const`.

   ```ts
   const transactionStatus = await (async (): Promise<TransactionStatus> => {
     switch (vendorStatus) {
       case VENDOR_STATUS.SETTLED:
         return TRANSACTION_STATUS.COMPLETED;
       case VENDOR_STATUS.DECLINED:
         return TRANSACTION_STATUS.FAILED;
       default:
         return TRANSACTION_STATUS.PENDING;
     }
   })();
   ```

| Excuse | Reality |
|---|---|
| "The nested ternary is short enough" | Short is not the test. Nested is the violation. |
| "`if (!x) return null;` is one line, braces are noise" | An exit gets a block. The block is what makes the exit visible. |
| "An `else if` chain is clearer than a switch here" | The switch names the value once and lists the cases. The chain repeats the value on every line. |
| "An empty `let` is simpler than an IIFE" | The empty `let` is mutable state waiting for a case that forgot to assign it. The IIFE cannot forget. |

## 6. Classes

1. **Order: properties, then constructor, then methods. Inside each group: static, private, public.** For methods: static, private, public getters and setters, public methods.

2. **`readonly` only when absolutely needed.** Not as a habit, not as "better to have than not", not because "reassigning it would be a bug". A field is `readonly` only when the codebase already contains, or the task names, a caller that would otherwise write it and must be stopped by the compiler. Constructor-injected dependencies, internal maps, loggers, and repositories do not qualify; they are written once by the constructor and by nobody else, and the modifier adds nothing. The same holds for `ReadonlyMap`, `ReadonlyArray`, and `Readonly<T>`.

| Excuse | Reality |
|---|---|
| "`readonly` documents intent and costs nothing" | It costs a compiler error the day the field legitimately changes. Add it when a write would be a bug, not before. |
| "Reassigning an injected dependency would be a bug, so `readonly` is justified" | Nobody reassigns it. A modifier that guards against a write no code makes is the habit this rule bans. |
| "The public method is the important one, it goes first" | Order is static, private, public. The reader learns the order once and finds everything in every class. |

## 7. Functions

1. **Early exit, always.** Edge cases, guards, validation, and non-primary paths come first, each with its own `return` or `throw`. The main logic sits last, at the top indentation level, with no `else` wrapped around it.

2. **One data parameter, then one options parameter. Nothing else.** A function declares at most two parameters, and each has a fixed role:

   | Position | Name | Holds | Required |
   |---|---|---|---|
   | First | the data | Everything the function works on. One value, or one object holding all the values. | Yes, when the function takes any input |
   | Second | `options` | Only optional configuration: flags and settings that change *how* the data is processed. | No — every field optional, the whole object optional |

   The options object never holds the main data and never holds a required field. Two pieces of data are one object with two fields, not one positional value plus one field in `options`. Two inputs of equal standing (`left` and `right`, `source` and `target`) are one object with both.

   **BEFORE you write any signature:**

   1. **LIST** the inputs. Mark each one *data* (what the function works on) or *behaviour* (how it should work).
   2. **FOLD** all data inputs into the first parameter: a single value when there is one, an object with a named exported type when there are several.
   3. **FOLD** all behaviour inputs into a second parameter named `options`, with a named exported type whose fields are all optional.
   4. **If a behaviour input is required, it is data.** Move it to the first parameter.
   5. **If you are adding an input to an existing function**, refit the whole signature to this shape and update every call site in the same change.

   ```ts
   // Wrong — four positional parameters; the reader sees values, not meanings.
   const createUser = (email: string, name: string, role: Role, sendWelcomeEmail: boolean) => { /* … */ };

   // Wrong — required data hiding in options.
   const createUser = (email: string, options: { name: string; role: Role }) => { /* … */ };

   // Right — one data object, one options object.
   type NewUser = { email: string; name: string; role: Role };
   type CreateUserOptions = { sendWelcomeEmail?: boolean };

   /** Creates a user record and returns its id. */
   const createUser = (
     { email, name, role }: NewUser,
     { sendWelcomeEmail = false }: CreateUserOptions = {},
   ): Promise<string> => { /* … */ };

   createUser({ email: 'a@b.com', name: 'Ann', role: Role.Admin }, { sendWelcomeEmail: true });

   // Right — two equal inputs are one data object.
   const add = ({ left, right }: Operands): number => left + right;
   ```

   Three exemptions exist, and nothing else counts as one: signatures you do not control (callbacks required by a library or the language, such as `Array.prototype.map` or a React reducer); constructors whose parameters a framework injects by position (a Nest.js `@Injectable()` constructor keeps one parameter per dependency); and existing functions you were not asked to change (leave their signatures alone; every new function still follows this rule).

3. **Pure by default.** A function computes a new value from its inputs. As few complex functions as possible; a function does one thing.

4. **Never mutate what you were given.** A function never changes a parameter and never changes a variable outside its body. When data has to change, build a new object or a new variable that holds the changed data and return it. Prefer `map`, `filter`, spread, and `toSorted` over `push`, `splice`, `sort`, and property assignment on something you did not create in this function. A local object created inside the function may be filled in before it is returned; that is construction, not mutation.

   ```ts
   // Wrong — mutates the parameter; the caller's `user` changed under it.
   const activate = (user: User): User => {
     user.isActive = true;
     return user;
   };

   // Right — a new object; the caller's `user` is untouched.
   const activate = (user: User): User => ({ ...user, isActive: true });
   ```

   Three exemptions exist, and nothing else counts as one:

   - **`this` inside a class.** A method may change its own instance's state. It still never mutates its parameters.
   - **Objects whose API is mutation.** An Express `res`, a React ref, a DOM node, a stream. Call their API; do not reassign their fields beyond what that API defines.
   - **Queries and database models.** A function may take a query builder or an ORM model and mutate it, and then it MUST: (1) return nothing, typed `void` or `Promise<void>`; (2) say in its JSDoc that it mutates the parameter; (3) name the operation and the model in its name, such as `addBillingAddressToUserModel` or `applyTenantScopeToTicketQuery`.

5. **Values in, values out. No functions as parameters.** Pass the data a function needs, not a callback that computes it. Omit passing functions to functions wherever the language allows it; the exemption is a signature you do not control (`map`, `filter`, an event listener).

6. **Arrow functions for every new function.** `const fetchUser = async (userId: string): Promise<User | null> => { /* … */ }`. Methods inside a class stay methods.

7. **A JSDoc line on every function** (section 2 governs its form).

| Excuse | Reality |
|---|---|
| "It is only three parameters" | Three is the violation. The shape is data, then options. |
| "The second value is small, I'll put it in options" | Options hold behaviour, never data. Two values are one object with two fields. |
| "This field is required, but it configures behaviour" | Required means data. Move it to the first parameter. |
| "It is a private helper, nobody else calls it" | Private helpers grow parameters fastest and get exported next quarter. Every function follows the rule. |
| "Callers would have to type braces" | Two braces buy named arguments and a call order that cannot be got wrong. |
| "I will refactor it into an object later" | Later never arrives, and the call sites have multiplied. Write it as an object now. |
| "This is a constructor, not a function" | A constructor is a function. So is a method, a factory, and a hook. |
| "I called the third one `config`, so it is already an object" | Then it is the options object, and everything required in it moves to the data parameter. |
| "Copying the object costs an allocation" | Readability outranks performance. Measure before you care. |
| "The caller does not use the object afterwards" | The next caller will. Purity is a property of the function, not of today's call sites. |
| "I only set one field" | One field is a mutation. The caller's object is no longer what it passed. |
| "A callback is the cleanest way to customize this" | A value is cleaner. Pass the flag or the data, and branch inside. |

## 8. Patterns

1. **No helper for a single call site.** Logic used in one place stays inside the function that uses it. Extract it into a named function the day a second caller appears, not before. A file of ten one-use helpers is ten places to look for one behaviour.

2. **Readability outranks performance and compactness.** Write the version a new team member reads fastest. Choose it over the version that runs faster and over the version that fits in fewer lines, every time the two differ. Three plain statements beat one dense expression; a named intermediate variable beats an inline chain. Optimize only when a measurement names the hot path, and say so in a comment at the optimized site. Without that measurement, "faster" is a guess and the compact form is a cost the next reader pays.

3. **Reuse what the codebase already has.** Its patterns, its utilities, its conventions. Look before you write.

4. **No new dependency and no architectural change unless asked.** A library, a layer, a pattern the repository does not already use: propose it in one line and wait.

| Excuse | Reality |
|---|---|
| "Extracting the helper makes the function shorter" | Shorter is not the target. The reader now jumps to a second place to learn one thing. |
| "The helper will surely be reused" | Then extract it when it is. A prediction is not a second caller. |
| "The one-liner is idiomatic" | Idiomatic to you. The three-line form is readable to everyone. |
| "This allocation is wasteful" | Measure it. Until a profile names this line, readability decides. |
| "Fewer lines means less to maintain" | Fewer lines means more per line. Maintenance cost is reading cost. |
| "This small library saves fifty lines" | Fifty lines anyone can read, against a dependency someone must audit forever. Ask first. |

## 9. Tests

1. **Production code never knows about tests.** No stub, no seam, no flag, no injectable hook, no exported internal, no `if (process.env.NODE_ENV === 'test')` exists in runtime code to make a test easier. Runtime code is written for production only.

2. **Tests may do anything.** None of the rules above bind a test file: a test may monkeypatch, mock a module, reach into private state, and use any workaround that proves the behaviour. Every rule above binds the code under test.

| Excuse | Reality |
|---|---|
| "Exposing this one internal makes the test trivial" | It makes the internal public. Test through the public surface, or mock the module in the test. |
| "A test-only branch is harmless in production" | It is untested production code that runs in production. Delete it. |

## Red flags — thoughts that mean stop

- "This change is too small for the house rules."
- "I read this skill last session, I remember it."
- "I'll skim the headings, the rules are the usual ones."
- "`i` is fine in a two-line callback."
- "The JSDoc would just repeat the name."
- "A `// Step B8` tag helps the reviewer."
- "This value is missing, so `undefined` is fine."
- "It is one string, a constant is overkill."
- "The cast is safe, I know the shape."
- "`unknown` is honest here."
- "The nested ternary is short enough."
- "`if (!x) return null;` is one line, braces are noise here."
- "An empty `let` filled by the switch is simpler."
- "`readonly` is harmless, add it everywhere."
- "Three parameters reads fine here."
- "I'll put the second value in options, it's tiny."
- "Setting one field on the argument is not really mutation."
- "A callback parameter is the flexible choice."
- "Extract it now, it will be reused."
- "The compact version is more elegant."
- "A small test hook in production is fine."
- "The file already breaks these rules, so one more line does not matter."
- "It is a snippet in an answer, not real code."

**All of these mean: STOP.** Re-read the section above, and follow it. Where a rule genuinely cannot apply, say so in one line and name which one; never skip it silently.

## Bottom line

Read this file to the end before the first line, and state that you did. Full-word names of three letters or more that say what a thing holds. A one-sentence JSDoc on every function, method, class, and property; no plan tags, no file headers, inline comments only for outside reasons and one-line steps. `null` for absence, strings as `as const` constants, numbers checked once at the boundary. No `any`, no casts, generics and declared return types instead. No nested ternaries, braces on every exit and nowhere else, `switch` for repeated equality, an IIFE when the switch yields a value. Classes ordered static, private, public; `readonly` only when a write would be a bug. Early exits; one data parameter then one options parameter; pure functions that never mutate their inputs, with three named exemptions; values instead of callbacks; arrow functions. No single-use helpers, readability over speed and brevity, reuse what exists, no unasked dependencies. Production code that knows nothing about its tests.

Not one line of code outside these rules.
