/** One place in the board-wide waiting order: the saved order in which
 *  queued work across every project is started, which the queue editor
 *  rearranges. A job step, a group's step or a merge or deploy waiting for
 *  its repository's lock each holds one. */
export interface WaitingEntry {
  /** `job:<job id>:<step index>`, `group:<group id>:…`, `merge:…` or
   *  `deploy:…`; the saved order is a list of these ids. */
  id: string;
  project: string;
  label: string;
  /** The step the entry waits to run, such as `implement`, `land` or `deploy`. */
  operation: string;
  /** Why it waits, in one English sentence. */
  reason: string;
  jobId?: string;
  groupId?: string;
  /** Its job is already merging: a Deploy waits for it whatever the order says. */
  underWay?: boolean;
}
export interface WaitingSnapshot {
  revision: number;
  entries: WaitingEntry[];
}
/** What the tab holding the queue editor's lease is handed: the order as it
 *  stands, and what it needs to move one job and save. */
export interface Owner extends WaitingSnapshot {
  /** The one entry the editor may move: the job it was opened for. */
  targetId: string;
  /** The opening ids: the entries waiting when the editor opened. The job
   *  may move ahead only of these, never of work that arrived later. */
  openingIds: string[];
  /** Names this lease; a later one gets another. */
  token: string;
  /** Names the serving process, so a lease from before a restart is refused. */
  generation: string;
  /** When the lease runs out unless it is renewed, in epoch milliseconds. */
  expiresAt: number;
}
/** The owner's credential: what the editor sends back to prove it still holds
 *  the lease, and the revision of the order it was handed. */
export interface Credential { token: string; generation: string; revision: number }
export interface WaitingOptions {
  path?: string;
  now?: () => number;
  persist?: (order: string[], revision: number) => void;
  changed?: () => void;
  refresh?: () => WaitingEntry[];
  admit?: (entry: WaitingEntry, entries: WaitingEntry[], admitted: ReadonlySet<string>) => boolean;
  retainAbsent?: (id: string) => boolean;
  /** A reason worked out from the whole queue, in place of the entry's own. */
  reasonOf?: (entry: WaitingEntry, entries: readonly WaitingEntry[], admitted: ReadonlySet<string>) => string | undefined;
  /** Whether an entry's job is already merging (`WaitingEntry.underWay`). */
  underWay?: (entry: WaitingEntry) => boolean;
  /** The id whose place in the order a new entry takes, if any. */
  placeOf?: (entry: WaitingEntry) => string | undefined;
}
