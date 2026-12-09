import type { WaitingEntry } from "./types.ts";

/** The selected job may move up or down past the work that was waiting when
 *  the editor opened; every other entry keeps its order, and work that
 *  arrived since stays behind it. It may not move up past a `pinned` entry
 *  that stood ahead of it. */
export function legalMove(issued: readonly string[], ids: readonly string[], target: string, opening: readonly string[], pinned: ReadonlySet<string> = new Set()): boolean {
  if (!issued.includes(target) || ids.length !== issued.length || new Set(ids).size !== ids.length) return false;
  const others = issued.filter(id => id !== target);
  if (ids.filter(id => id !== target).some((id, i) => id !== others[i])) return false;
  const waiting = new Set(opening);
  const ahead = ids.slice(0, ids.indexOf(target));
  const stayAhead = issued.slice(0, issued.indexOf(target)).filter(id => pinned.has(id));
  return ahead.every(id => waiting.has(id)) && stayAhead.every(id => ahead.includes(id));
}

/** The pinned entries: those `targetId` may not pass on its way up in the
 *  queue editor. For a Deploy, every entry whose job is already merging,
 *  since the Deploy waits for each of them whatever the order says. Merges
 *  keep the queue's order among themselves, so nothing else is held. Unrelated
 *  to a pinned project, which the Projects list draws first. */
export function pinnedFor(entries: readonly Pick<WaitingEntry, "id" | "operation" | "underWay">[], targetId: string): Set<string> {
  const target = entries.find(entry => entry.id === targetId);
  if (target?.operation !== "deploy") return new Set();
  return new Set(entries.filter(entry => entry.underWay).map(entry => entry.id));
}
