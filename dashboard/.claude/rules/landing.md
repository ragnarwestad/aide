---
paths:
  - "src/serve/land-branch/**"
  - "src/serve/runner-setup/**"
  - "src/serve/setup/land.ts"
  - "src/serve/spec-views/**"
  - "src/git/branch-merge/**"
  - "src/git/spec-folder-landing.ts"
  - "src/git/merge-hooks.ts"
  - "src/queue/runner/**"
  - "src/render/pages/specs-list/**"
  - "src/render/pages/spec-page/**"
  - "src/project/parse-status/**"
  - "test/serve/land-branch/**"
---

# Merge, archive and close

How a step's branch reaches main, and what the rows and pages that read
it may ask. Loaded for the code that merges a branch and for the code that
reads what a merge left.

## Merge

`docs/landing.md`, and `docs/job-states.md` for the job's side of it.

- **No step's work is merged by hand.** `landBranch` in
  `dashboard/src/serve/land-branch/merge.ts` is the one place a branch
  merges, under `mergeLock` per repo root. There is no Merge or Approve
  button, no `gateAfter`, no `awaiting-approval` state.
- **`implement` merges nothing, so no reader may ask the default branch
  whether it ran.** It falls through the merge dispatch by design
  (`runner-setup/`), and its `4-status.md` stays on its branch until
  archive merges it — so `SpecTarget.done`, which prefers the state file
  on the default branch, names `create, analyze` and no more while a spec
  waits on a tick. `historyDone` is the git-proved list, unmerged
  branches included, and it is what a question like "has implement run"
  reads (`archiveHeldBackApplies`). Asking `done` alone would drop the
  acceptance hold-back from every row waiting on one.
- **An `onLanded` callback runs before its own job's `landing` is
  cleared.** `holdLanding` owns it for both an uninterrupted merging
  and one resumed after a restart, and clears it only when the whole merging promise
  settles, `onLanded` included. A callback that reads `queue.list()` sees
  its triggering job still marked as merging, and treats that one row
  as settled by hand; every other row's `landing` is trustworthy.
- **`landing` changes only through `sendLanding`** (`src/queue/landing/machine.ts`).
  A Cancel is read from it, never from the job's own state: a job
  cancelled while its next step waited still has its finished step merged.
- **An `archive` merges on `terminalReason: "completed"` alone.** A
  refusal from `aide-archive-spec` (`not-implemented-yet`,
  `acceptance-criteria-unticked`) is `ok` and the job is `done` — the
  row reads "archive held back" from `4-status.md` — but nothing was
  archived, and `already-landed` has nothing left to merge. Neither
  reaches `landArchivedSpec`: merging a refusal would merge implement's
  code branch into main with the spec still active. A stopped, failed or
  interrupted archive merges nothing either: its pre-check moves the folder
  on the branch, and the move reaches the default branch only when the
  archive step completes and merges.
- **Two `archive` steps never run at once in one project.** Both branch
  from the code root's main and both merge into it; the second is held
  `queued` with the reason on its row until the first has merged — the
  same shape as the two hold-backs beside it in `Runner.tick()`. "Has
  merged" includes the merge itself: a job whose archive step ended
  reads `done` with `landing` set while its branch is merged, and an
  archive started in that window brings its branch up to a main the
  merge has not reached yet. An analyze or implement merging moves the
  specs repository alone and holds nothing — `landStepBranch` leaves the
  code root out even when the run's own catch-up merge moved it. Where
  the specs live inside that root, an analyze, reopen, close or
  sent-back implement merging copies the spec's own folder onto main and
  nothing else of the branch (`landSpecFolderOnly`,
  `git/spec-folder-landing.ts`, chosen in `handed-to-merge.ts`): code
  reaches main through `archive` alone.
- **Origin decides whether an `archive` merge finished.** It asks
  whether `aide/<folder>` is still on origin, and a root that holds it is
  a merge that did not finish. The check is `archive`'s alone, by its
  merge policy (`land-branch/policy/`); a failed merging moves the job
  to `failed` and ONLY from `done`; an unanswerable `ls-remote` is `null` and claims nothing;
  the "not merged" row is filtered on the BRANCH and on git's merged
  answer (`peekMerged`), never on `errorReason` or a job record — an open
  branch merged in every root that holds it is an archived row with
  Delete branch; and it adds its sentence only when the merge loop
  reported no failure of its own — one reason per row.
- **A merge the project's suite refused STOPS the job, it does not fail
  it.** `errorReason: tests-red` takes the `landing-held` transition to
  `stopped` with `stopReason: tests-red`, and the row's mark is amber and
  reads "tests red": the step ran and the merge was built, and what is
  missing is a green suite. Every other merging failure stays red.
- **`codeLanding: pr` keeps the CODE root's branch open** on an `archive`
  merge (`codeRoot: "merge-unless-pr"` in its merge policy) and runs
  every step with `--push pr`; the two halves are never separated. The manifest is a DEFAULT for `--push`, never an override;
  the specs root keeps auto-merging; `errorReason` has no member for it —
  `prOpen` splits the wording instead.
- **`StepResult.at` is absent until a merge step's merge settles**, not
  from the moment its own process exits — `holdLanding` stamps both an
  uninterrupted merging and one resumed after a restart, so a phase's own
  duration keeps counting through the merge. Any
  new reader of `Job.results[]` has to treat `at` as optional; a
  standalone type that copies `StepResult`'s shape by hand (rather than
  reusing it) needs the same optionality, or `tsc --noEmit` only catches
  the mismatch once something is assigned into it.

## Archive

`docs/landing.md`, "Archive resolves the conflict itself".

- **A conflict is `archive`'s and `implement`'s to resolve, by the
  literal step names, never a denylist.** `update_branch_to_base()` hands
  them the worktree with the merge OPEN; every other step aborts and
  refuses. `aide-run-spec` aborts a merge still open before it commits,
  at the end of the step and on a Cancel, so conflict markers are never
  committed. The
  merge's test gate (`docs/landing.md`, "The tests run on the merge,
  once") is what stops a resolution that breaks the suite: red drops the
  merge, and nothing merges.
- **`core/scripts/aide-archive-spec` decides and moves; the step's model
  keeps only conflict resolution and doc feedback.** It runs twice in one step
  by design, and `already-archived` is the idempotent second answer.
- **A re-run of `archive` finds a folder that has moved:** `aide-run-spec`
  resolves `--spec` against the active folder first and `archive/` second,
  gated on the branch still being on origin.

## Close

A spec whose idea did not hold — a fourth member of the
archive/reopen family, with its own phase (`closed`) rather than
reusing `archived`'s. `core/scripts/aide-close-spec` is `aide-archive-spec`'s
stamp-and-move tail without its `not-implemented-yet`/`acceptance-criteria-
unticked` gates: Close is legal from every phase Archive would refuse.

- **The code root's branch is deleted, never merged.** `landClosedSpec`
  (`land-branch/steps.ts`) merges like `landArchivedSpec`, but
  `landBranch`'s own `discard(root)` (`land-branch/merge.ts`) routes the
  code root to `deleteBranchOnly` (`git/branch-merge/delete-branch.ts`) instead of
  `mergeBranchIntoDefault` — steps 1, 7 and 8 of that function alone, no
  merge, no gate, no push. The specs root still merges normally, carrying
  the folder move and the `**Closed:**` stamp into the specs repo's own
  history. Specs inside the code root have no specs root of their own:
  there the folder is copied onto main first, then the branch deleted.
- **A discarded root reports and installs nothing.** `RepoMergeResult.discarded`
  is what tells `landBranch`'s per-repo success branch a root was deleted
  rather than merged — the merge-events report and `installAfterMerge`
  both skip it; a failed branch delete is still recorded through the same
  `branchDeleteError` archived specs already carry.
- **`closed` reads distinctly from `archived` everywhere a spec's state is
  shown**: `SpecRef.closed` (off the `**Closed:**` stamp), the
  specs list's own `CLOSED_STATE` (excluded from both the Archived and
  Active filters), and the spec page's `closedLine` in place of
  `archivedLine`. `isArchivedRow` (specs-list) includes it —
  every caller's real question is "is this row locked", true of a closed
  row the same way.
