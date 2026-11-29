import { cancelLanding } from "../land-branch/cancel-landing.ts";
import type { LandingStore } from "../../queue/landing/machine.ts";

const stopped = new Set<string>();

export function beginLand(id: string): void { stopped.delete(id); }
export function endLand(id: string): void { stopped.delete(id); }

export function checkLandStop(id: string | undefined): void {
  if (id && stopped.has(id)) throw new Error("Land stopped by user");
}

export function stopLand(store: LandingStore, id: string): void {
  stopped.add(id);
  cancelLanding(store, id);
}
