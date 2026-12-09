# LLM coding discipline

Behavioral rules that guard against two common LLM failures: silent
assumptions and scope creep. Inspired by Andrej Karpathy's observations
on where language models fall short when writing code.

**Trade-off:** These rules favor caution over speed. On trivial tasks,
use judgment.

## Table of contents

- [Think before you code](#think-before-you-code)
- [Surgical changes](#surgical-changes)
- [Documentation describes now, not history](#documentation-describes-now-not-history)
- [Every domain term is explained](#every-domain-term-is-explained)
- [See also](#see-also)

---

## Think before you code

**State assumptions explicitly and surface trade-offs.**

Before implementing:

- State your assumptions explicitly. If you are unsure, ask.
- Lay out multiple interpretations when they exist, rather than silently picking one.
- If a simpler approach exists, say so. Push back when there is reason to.
- If something is unclear, stop. Put the confusion into words. Ask.

---

## Surgical changes

**Touch only what the task requires. Clean up only your own mess.**

When modifying existing code:

- Leave adjacent code, comments, and formatting as they are.
- Leave working code alone rather than refactoring it.
- Follow the existing style, even if you would have done it differently.
- Leave unrelated dead code in place, and mention it.

When your changes leave orphaned code behind:

- Remove imports, variables, and functions that *your* changes made unused.
- Leave dead code that was already there, unless asked to remove it.

Rule of thumb: every line you change should be directly traceable to what
the user asked for.

---

## Documentation describes now, not history

Living documentation, code comments and test names describe current
behaviour and its reason. Keep change history, dates and spec references
in git. State each rule once, with a one-line reason when it helps.

---

## Every domain term is explained

**A word for a concept of the product is explained where it is
introduced, in the same change.** A reader meeting "member" or "lead" in
a comment must be able to find what it means without reading the code
that uses it.

- The type, field or constant that holds the concept gets a doc comment
  saying what it is, not only what is done with it.
- When the project keeps a glossary, the term gets an entry there too.
- Other places use the word as defined, without defining it again.

---

## See also

Related principles covered elsewhere, or stated here once:

- **Simplicity first** — choose the smallest change that solves the problem asked for, with no
  speculative abstraction
- **Goal-driven execution** (verifiable success criteria, RED → GREEN → REFACTOR) — `testing.md` and `/tdd-coach`
- **Never hand-write a spec's files** — the `spec-structure` rule/skill, "Templates"
