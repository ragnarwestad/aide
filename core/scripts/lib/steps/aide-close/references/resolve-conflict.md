# Resolving the conflict close was handed

## Table of contents

- [Why this routine exists](#why-this-routine-exists)
- [What you are standing in](#what-you-are-standing-in)
- [Workflow](#workflow)
  - [Step 1: See what the conflict is](#step-1-see-what-the-conflict-is)
  - [Step 2: Resolve, or decide not to](#step-2-resolve-or-decide-not-to)
  - [Step 3: Finish the merge](#step-3-finish-the-merge)
  - [Step 4: Check the files the resolution touched](#step-4-check-the-files-the-resolution-touched)
  - [Step 5: Carry on, or undo](#step-5-carry-on-or-undo)
- [The one thing this routine must never do](#the-one-thing-this-routine-must-never-do)

---

## Why this routine exists

Finish the specs branch's open merge before closing the spec. A successful
resolution lets the dashboard merge the updated specs branch; an unsafe
resolution leaves the branch exactly as it was found and stops close.
The code branch is discarded by close, never merged by this routine.

## What you are standing in

`aide-run-spec` has already started the merge. A conflict confined to the
spec's own `4-status.md` is resolved mechanically with the default
branch's copy before this routine starts. Any remaining conflict needs
both sides' intent checked below.

Your working directory is a throwaway worktree of the spec's branch, and
the merge is **open**:

- `MERGE_HEAD` is set — `git rev-parse -q --verify MERGE_HEAD` answers
- the conflicted files carry `<<<<<<<`/`=======`/`>>>>>>>` markers
- `ours` is the spec's branch, `theirs` is the default branch

Nothing else is prepared for you. The default branch is never touched by
this step, in this worktree or anywhere else.

## Workflow

### Step 1: See what the conflict is

1. `git status --short` — the `UU`/`AA`/`DU` entries are the conflict
2. `git log --oneline HEAD..MERGE_HEAD` — what arrived on the default
   branch since the spec's branch was made
3. `git log --oneline MERGE_HEAD..HEAD` — what the spec's own work is

Read the spec's `1-description.md` and `3-solution.md` if the branch's
intent is not obvious from its commits. Both sides had a reason; you are
merging two intents, not two texts.

### Step 2: Resolve, or decide not to

Resolve each conflicted file so that **both** sides' intent survives.
Never a mechanical `--ours`/`--theirs` across the board: that discards
one side's work by policy rather than by judgement.

**Bias toward stopping.** Resolving is worth doing when the two sides
touched the same region for unrelated reasons — an import list, a table
of entries, adjacent functions, a document's sections. It is NOT worth
guessing at when the two sides changed the same logic in incompatible
ways, when either side's intent is unclear, or when a correct merge
would mean writing new code neither side wrote. In those cases go
straight to Step 5 and undo — a wrong merge that passes the checks in
Step 4 is the one failure this routine can cause that nobody sees, and
close merges the specs changes it resolves.

Then remove every marker and `git add` each file you resolved.
`git diff --check` and `grep -rn '<<<<<<<'` over the resolved files
before moving on: a marker left in a file is a syntax error committed.

### Step 3: Finish the merge

```bash
git commit --no-edit
```

The merge was started with `--no-edit`, so the message git prepared is
the right one. Do not amend it and do not add a second commit for the
resolution — the merge commit IS the resolution.

### Step 4: Check the files the resolution touched

Close merges spec files alone, and no test suite runs on a specs merge:
the project's tests run only when code is merged, and close discards the
code branch. So the check is on the resolved files themselves, here, and
nothing checks them after you:

1. `git diff --check HEAD^1 HEAD` — no leftover conflict marker and no
   whitespace error anywhere the merge changed
2. `npx markdownlint-cli2 <the resolved .md files>`, only when the
   repository has a markdownlint config at its root
   (`.markdownlint-cli2.*` or `.markdownlint.*`); without one, skip it
   and say so in the report
3. Read each resolved file once, whole: every heading, list and table is
   still complete, and in `4-status.md` every checkbox row is still there
   with its tick as one of the two sides left it

Run each check once, in the foreground. Never skip this step, and never
report a resolution as done without it.

### Step 5: Carry on, or undo

**Every check clean:** the resolution is finished. Go back to
the Close step's Step 1 and run `aide-close-spec` again — now past the
conflict, it checks the closing reason and moves the spec exactly as an
ordinary run does. `aide-run-spec` commits anything still uncommitted,
pushes the BRANCH, and reports the run. There is nothing to push by
hand.

**A check fails, or you decided in Step 2 not to resolve:** put the branch
back exactly where you found it, then report why. Close stops here —
do NOT go on to stamp or move the folder.

```bash
# The merge was never committed:
git merge --abort

# The merge WAS committed and a check then failed — go back to the
# commit the branch was on before this run touched it:
git reset --hard <the sha from `git log --oneline` before the merge commit>
```

Then say, in one paragraph a user reads on the row: which files
conflicted, what the two sides wanted, and what stopped you — the check
that failed and what it said, or the judgement you would not make. Name the
branch, because a conflict that reaches a reader is one no machine could
settle and the diff is where they have to look. Do not recommend a next
step you did not take.

`git status --porcelain` must be empty and `HEAD` must be back at the
commit the branch started on. That is what leaves the branch untouched:
`aide-run-spec` pushes a repo only when its `HEAD` moved, so a branch
put back where it was never reaches origin. If this routine dies before
it decides — a crash, a cancellation, a budget stop — `aide-run-spec`
aborts the unfinished merge itself before its commit loop runs, so the
conflict markers are never committed as a resolution either way.

## The one thing this routine must never do

**Never push, and never touch the default branch.** No `git push`, no
`git switch main`, no merge in the other direction. `aide-run-spec`
owns the push and pushes the spec's branch only; the default branch is
merged by the dashboard once close has reported success — never by
this routine, and never half-way.

Rules:

- Stopping is a successful outcome of this routine, not a failure of
  it — an unresolvable conflict reported plainly is worth more than a
  guess. It does mean close stops too: a spec whose branch will not
  merge is not a spec that can be closed
- Never leave `MERGE_HEAD` set: finish the merge or abort it
- A code block closes with a bare ` ``` `, not ` ```text `
