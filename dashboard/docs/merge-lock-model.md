# The merge lock model

## Table of contents

- [What it checks](#what-it-checks)
- [What it models](#what-it-models)
- [What it leaves out](#what-it-leaves-out)
- [Running it](#running-it)
- [Reading a counterexample](#reading-a-counterexample)
- [Changing it](#changing-it)

---

`docs/tla/MergeLock.tla` is a TLA+ model of the merge lock on one repository root, and of the jobs
that meet there. The model checker TLC tries every order in which those jobs' steps can happen, and
reports the shortest one that breaks a rule. It checks the design, not the code: nothing ties the
model to `src/`, so a change to the queue or the merge lock changes the model first, runs it, and
then changes the code to match. It is not part of either test suite.


## What it checks

- **`CancelledNeverPushes`** — a landing cancelled before its push began never pushes.
- **`LandingsEnd`** — every landing ends, landed or cancelled.
- **`DeployEnds`** — a Deploy that installed always restarts the dashboard.


## What it models

| In the model                         | In the code                                                                  |
|--------------------------------------|------------------------------------------------------------------------------|
| `StepDone`                           | an Archive step ends and its landing waits at the lock (`holdLanding`)       |
| `order`, `Grant`, `Reject`           | `WaitingDispatch` in `src/queue/waiting/dispatch.ts`: `drain()` and `tryRun` |
| `Cancel`, `cancel`                   | `cancelLanding` in `src/serve/land-branch/cancel-landing.ts`                 |
| `TestsDone`                          | `checkLandingCancel` after the test script, in `landBranch`                  |
| `OtherTakes`, `OtherReleases`        | `mergeLock.run` callers, which do not wait in the saved order                |
| `DeployClaims` … `DeployRestarts`    | `runDeploy` and `restartAfterLanding`                                        |
| `DashboardRestarts`, `Resume`        | `restoredLanding` in `src/queue/persist.ts` and `resumeCutLandings`          |


## What it leaves out

- One repository root, and two Archive landings. Merge, Close and schedule landings take the same
  lock the same way and are not modelled apart.
- The runner script and the checkout lock.
- A restart while a Deploy holds the lock or is installing.
- Cancelling the Deploy itself.
- The lock's other holders are capped at `MaxOthers`: they can take the lock ahead of a waiting
  landing, and with no cap they could do so forever.


## Running it

It needs Java and the TLA+ tools, neither of which the dashboard uses otherwise:

```bash
mise install java@temurin-21.0.13+9.0.LTS
mkdir -p ~/.aide/tla
gh release download v1.7.4 -R tlaplus/tlaplus -p tla2tools.jar -D ~/.aide/tla
```

Then, from `dashboard/docs/tla`:

```bash
mise exec java@temurin-21.0.13+9.0.LTS -- \
  java -cp ~/.aide/tla/tla2tools.jar tlc2.TLC -config MergeLock.cfg -workers 2 MergeLock.tla
```

It takes about a second and ends with `No error has been found`. `MergeLock.cfg` sets the number of
jobs and restarts; raising them grows the run quickly.


## Reading a counterexample

A broken rule comes with the states that lead to it, one action at a time. Check each step against
the code before believing it: a model that does something the code does not is as likely as a bug in
the code. When the model is wrong, fix the model.


## Changing it

When the code a row in [What it models](#what-it-models) names changes, change the action beside it
in the same commit. A new rule goes in as a property in the model and a line in `MergeLock.cfg`.
Before trusting a new rule, break the model on purpose — remove the check it relies on — and see TLC
report it.
