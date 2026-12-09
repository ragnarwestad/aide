// The deadline every test that starts a real browser runs under.
//
// What every such file allows for is the same thing: a chromium launch,
// which takes what it takes when the suite is running several bun
// processes beside it, and 20 s loses tests to launches that are merely
// slow. Raising bun's own `--timeout` does nothing, because a file's own
// `setDefaultTimeout` is what wins.
//
// One value, one place, and `test/design/browser-tests-have-their-own-pool.test.ts`
// refuses a browser test that sets its own instead.

import { setDefaultTimeout } from "bun:test";

/** 60 s: the launch is the cost, and a test that needs longer than this
 *  is waiting for something that is not coming. */
export const BROWSER_DEADLINE_MS = 60_000;

export function browserDeadline(): void {
  setDefaultTimeout(BROWSER_DEADLINE_MS);
}

/** What one browser or page call may take before it is reported as a
 *  hang. Under a suite that runs several bun processes side by side, a
 *  launch or a navigation can honestly take 10 s.
 *  Well under `BROWSER_DEADLINE_MS`, so a wedged call is still reported
 *  in its own words rather than as a bare test timeout. */
export const BROWSER_CALL_MS = 30_000;

/** A bounded wait around a browser or page call: a silent hang becomes a
 *  readable failure instead of a wedged suite. */
export function withBrowser<T>(promise: Promise<T>, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`${label} did not resolve within ${BROWSER_CALL_MS}ms`)), BROWSER_CALL_MS),
    ),
  ]);
}
