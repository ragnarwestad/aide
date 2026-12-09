/** An execution group's own state, apart from any one member's job
 *  (docs/job-states.md, "Execution group states"). */
export const EXECUTION_GROUP_STATES = [
  /** Membership is recorded; the group has not been queued. */
  "prepared",
  /** Waiting for a member's job to start. */
  "queued",
  /** A member's work has started. */
  "running",
  /** Halted, by an error or by Stop, keeping the error; it can continue. */
  "stopped",
  /** Member work is finished, but an acceptance criterion is still open. */
  "waiting-acceptance",
  /** The shared Archive is attempting the group's one merge. */
  "archiving",
  /** That merge succeeded, and the shared pull request, when required, is open. */
  "completed",
] as const;

export type ExecutionGroupState = typeof EXECUTION_GROUP_STATES[number];

export interface ExecutionGroupLog {
  step: string;
  sessionId?: string;
  streamFile?: string;
}

export interface ExecutionGroupJob {
  id: string;
  specFolder: string;
  logs: ExecutionGroupLog[];
}

/** Specs of one project run one after another on one shared branch and
 *  merged by one Archive (docs/GLOSSARY.md, "Execution group"). */
export interface ExecutionGroup {
  /** Read-only queue facts added to a page projection, never an execution authorization. */
  queuePosition?: { id: string; n: number; total: number; reason: string; operation: string };
  /** Read-only: the members the queue holds a place for before their own job exists. */
  queuedMembers?: string[];
  id: string;
  project: string;
  name: string;
  /** The editable label; name remains the stable membership identifier. */
  displayName?: string;
  /** The group's members: its specs, by folder, in the order they run. */
  members: string[];
  branch: string;
  state: ExecutionGroupState;
  createdAt?: string;
  startedAt?: string;
  completedAt?: string;
  /** The member, by folder, whose job the group queued or started last;
   *  during Archive, the member the shared Archive runs under. */
  currentMember?: string;
  /** Members, by folder, whose Implement has completed in this group. */
  completedMembers: string[];
  jobs: ExecutionGroupJob[];
  prUrl?: string;
  /** When Remove took the idle group off the Jobs tab. Everything else in the record stays. */
  removedAt?: string;
  error?: string;
  stoppedByUser?: boolean;
  /** Run-created groups reuse the first Run dialog's choices for every member. */
  sharedChoices?: boolean;
  /** The member phase choices consumed by the latest manual Start. */
  memberSteps?: Record<string, string[]>;
  /** The model chosen for the shared Archive, the one Archive that merges the whole group. */
  archiveModel?: string;
  /** The provider chosen for the shared Archive, beside `archiveModel`. */
  archiveProvider?: string;
}

export type PrepareExecutionGroup = Pick<ExecutionGroup, "project" | "name" | "members" | "branch" | "sharedChoices">;
