// A Merge whose push main refused tests again on the new main: the push has
// not happened, so Cancel is offered again.

import { expect, test } from "bun:test";
import { taskMarks } from "../../../src/serve/land-job/index.ts";

test("tests after a refused push clear the push mark", () => {
  const writes: Record<string, unknown>[] = [];
  const ctx = { queue: { update: (_id: string, patch: Record<string, unknown>) => { writes.push(patch); } } };
  const output = { mark: () => {} };
  const marks = taskMarks(ctx as never, { id: "merge-1" } as never, output as never);
  marks.progress("tests");
  marks.progress("push");
  marks.progress("tests");
  expect(writes).toEqual([{ landPushStarted: true }, { landPushStarted: undefined }]);
});
