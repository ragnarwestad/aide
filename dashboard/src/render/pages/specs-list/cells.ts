// The spec row's public surface, in parts: row-shared.ts
// (marks and hidden fields), row-state.ts (what a press would run and
// why), cell-helpers.ts (state/duration/cost cells and phase pips),
// row-marks.ts (the notice-line sentences a row's own fields can
// carry), row-controls.ts (fold/cancel/reopen/the state action),
// head-row.ts (the spec's own header row), phase-rows.ts (one line per
// phase) and notice-row.ts (the row's message panel). Kept as a barrel at this
// path because `specs-list.ts` and `model-picker/index.ts` both import from
// it. `model-picker` reads `runFormId` (row-state.ts's) through here,
// while `phase-rows.ts`, re-exported here, imports `sidePickers` and the
// rest FROM `model-picker` — so the import runs in a circle through this
// barrel: model-picker → cells.ts → phase-rows.ts → model-picker.

export { LIST_COLUMNS } from "./row-shared.ts";
export { runFormId } from "./row-state.ts";
export { foldControl } from "./row-controls.ts";
export { phasePips } from "./cell-helpers.ts";
export { firstActionLabel, specHeadRow } from "./head-row.ts";
export { phaseSubRows } from "./phase-rows.ts";
export { specNoticeRow } from "./notice-row.ts";
