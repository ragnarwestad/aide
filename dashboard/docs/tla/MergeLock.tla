---- MODULE MergeLock ----
\* The merge lock on one repository root: Archive landings waiting for it
\* in the saved order, Cancel on a landing, a Deploy, the lock's other
\* holders that do not wait in that order, and dashboard restarts.
\* docs/merge-lock-model.md says how to run it and what it leaves out.
EXTENDS Naturals, Sequences

CONSTANTS Jobs,          \* Archive jobs whose landing takes the lock
          MaxRestarts,   \* dashboard restarts outside a Deploy
          MaxOthers      \* mergeLock.run callers that skip the order

VARIABLES phase,      \* per job: work | waiting | gate | pushing | landed | cancelled | cut
          cancel,     \* the Cancel kept on the job (queue/landing/machine.ts)
          cancelled,  \* checked only: Cancel was pressed before the push began
          pushed,     \* checked only: the push began
          lock,       \* "none" | a job | "other" | "deploy"
          order,      \* landings waiting for the lock, in the saved order
          deploy,     \* idle | queued | holding | installed | restarted
          restarts,
          others

vars == <<phase, cancel, cancelled, pushed, lock, order, deploy, restarts, others>>

Landing == {"waiting", "gate", "pushing"}
AnyLanding == \E j \in Jobs : phase[j] \in Landing
Without(s, j) == SelectSeq(s, LAMBDA x : x # j)

Init ==
  /\ phase = [j \in Jobs |-> "work"]
  /\ cancel = [j \in Jobs |-> FALSE]
  /\ cancelled = [j \in Jobs |-> FALSE]
  /\ pushed = [j \in Jobs |-> FALSE]
  /\ lock = "none"
  /\ order = <<>>
  /\ deploy = "idle"
  /\ restarts = 0
  /\ others = 0

\* The archive step ends, and its landing waits for the lock.
StepDone(j) ==
  /\ phase[j] = "work"
  /\ phase' = [phase EXCEPT ![j] = "waiting"]
  /\ order' = Append(order, j)
  /\ UNCHANGED <<cancel, cancelled, pushed, lock, deploy, restarts, others>>

\* cancelLanding: the request is kept on the job.
Cancel(j) ==
  /\ phase[j] \in {"waiting", "gate", "pushing", "cut"}
  /\ cancel' = [cancel EXCEPT ![j] = TRUE]
  /\ cancelled' = [cancelled EXCEPT ![j] = cancelled[j] \/ ~pushed[j]]
  /\ UNCHANGED <<phase, pushed, lock, order, deploy, restarts, others>>

\* WaitingDispatch.drain rejects a waiting landing whose job is cancelled.
Reject(j) ==
  /\ phase[j] = "waiting" /\ cancel[j]
  /\ phase' = [phase EXCEPT ![j] = "cancelled"]
  /\ order' = Without(order, j)
  /\ UNCHANGED <<cancel, cancelled, pushed, lock, deploy, restarts, others>>

\* WaitingDispatch.drain: tryRun for the first landing in the saved order.
\* While a Deploy runs, a landing it does not wait for waits for it.
Grant(j) ==
  /\ order # <<>> /\ Head(order) = j /\ phase[j] = "waiting"
  /\ lock = "none"
  /\ deploy \notin {"holding", "installed"}
  /\ lock' = j
  /\ phase' = [phase EXCEPT ![j] = "gate"]
  /\ order' = Tail(order)
  /\ UNCHANGED <<cancel, cancelled, pushed, deploy, restarts, others>>

\* The tests end; checkLandingCancel runs after the script.
TestsDone(j) ==
  /\ phase[j] = "gate"
  /\ IF cancel[j]
       THEN /\ phase' = [phase EXCEPT ![j] = "cancelled"]
            /\ lock' = "none"
            /\ UNCHANGED pushed
       ELSE /\ phase' = [phase EXCEPT ![j] = "pushing"]
            /\ pushed' = [pushed EXCEPT ![j] = TRUE]
            /\ UNCHANGED lock
  /\ UNCHANGED <<cancel, cancelled, order, deploy, restarts, others>>

PushDone(j) ==
  /\ phase[j] = "pushing"
  /\ phase' = [phase EXCEPT ![j] = "landed"]
  /\ lock' = "none"
  /\ UNCHANGED <<cancel, cancelled, pushed, order, deploy, restarts, others>>

\* mergeLock.run callers (a spec-edit save, direct create, ...).
OtherTakes ==
  /\ lock = "none" /\ others < MaxOthers
  /\ lock' = "other" /\ others' = others + 1
  /\ UNCHANGED <<phase, cancel, cancelled, pushed, order, deploy, restarts>>

OtherReleases ==
  /\ lock = "other"
  /\ lock' = "none"
  /\ UNCHANGED <<phase, cancel, cancelled, pushed, order, deploy, restarts, others>>

DeployQueued ==
  /\ deploy = "idle"
  /\ deploy' = "queued"
  /\ UNCHANGED <<phase, cancel, cancelled, pushed, lock, order, restarts, others>>

\* mayAdmit: no job landing; runDeploy's prepare claims the lock.
DeployClaims ==
  /\ deploy = "queued" /\ lock = "none" /\ ~AnyLanding
  /\ deploy' = "holding" /\ lock' = "deploy"
  /\ UNCHANGED <<phase, cancel, cancelled, pushed, order, restarts, others>>

DeployInstalled ==
  /\ deploy = "holding"
  /\ deploy' = "installed" /\ lock' = "none"
  /\ UNCHANGED <<phase, cancel, cancelled, pushed, order, restarts, others>>

\* A restart loses the lock and the waiting order, and keeps a Cancel
\* (persist.ts, restoredLanding). A landing in flight is read back cut.
Restarted ==
  /\ lock' = "none"
  /\ order' = <<>>
  /\ phase' = [j \in Jobs |-> IF phase[j] \in Landing THEN "cut" ELSE phase[j]]
  /\ UNCHANGED cancel

\* restartAfterLanding waits for deployWaitForLandings, which is empty
\* here (the Deploy was admitted with no landing), and for a free lock.
DeployRestarts ==
  /\ deploy = "installed" /\ lock = "none"
  /\ deploy' = "restarted"
  /\ Restarted
  /\ UNCHANGED <<cancelled, pushed, restarts, others>>

DashboardRestarts ==
  /\ restarts < MaxRestarts
  /\ deploy \in {"idle", "queued", "restarted"}
  /\ restarts' = restarts + 1
  /\ Restarted
  /\ UNCHANGED <<cancelled, pushed, deploy, others>>

\* resumeCutLandings: the landing runs again from the result file.
Resume(j) ==
  /\ phase[j] = "cut"
  /\ phase' = [phase EXCEPT ![j] = "waiting"]
  /\ order' = Append(order, j)
  /\ UNCHANGED <<cancel, cancelled, pushed, lock, deploy, restarts, others>>

Finished ==
  /\ \A j \in Jobs : phase[j] \in {"landed", "cancelled"}
  /\ lock = "none" /\ deploy \in {"idle", "restarted"}
  /\ UNCHANGED vars

Next ==
  \/ \E j \in Jobs : StepDone(j) \/ Cancel(j) \/ Reject(j) \/ Grant(j)
                     \/ TestsDone(j) \/ PushDone(j) \/ Resume(j)
  \/ OtherTakes \/ OtherReleases
  \/ DeployQueued \/ DeployClaims \/ DeployInstalled \/ DeployRestarts
  \/ DashboardRestarts
  \/ Finished

Fair ==
  /\ \A j \in Jobs : WF_vars(StepDone(j)) /\ WF_vars(Reject(j)) /\ WF_vars(Grant(j))
                    /\ WF_vars(TestsDone(j)) /\ WF_vars(PushDone(j)) /\ WF_vars(Resume(j))
  /\ WF_vars(OtherReleases) /\ WF_vars(DeployClaims) /\ WF_vars(DeployInstalled)
  /\ WF_vars(DeployRestarts)

Spec == Init /\ [][Next]_vars /\ Fair

\* A landing cancelled before its push never pushes.
CancelledNeverPushes == \A j \in Jobs : ~(cancelled[j] /\ pushed[j])

\* Every landing ends, landed or cancelled.
LandingsEnd == \A j \in Jobs : <>(phase[j] \in {"landed", "cancelled"})

\* A Deploy that installed always restarts the dashboard.
DeployEnds == (deploy = "installed") ~> (deploy = "restarted")
====
