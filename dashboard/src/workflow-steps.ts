import data from "../../core/scripts/lib/workflow-steps.json" with { type: "json" };
/** One step of the workflow and how it is run, read from `core/scripts/lib/workflow-steps.json`. */
export interface WorkflowStepRecord { name:string;
  /** Who runs the step: `runner` is `aide-run-spec` in its own process; `board` is the server itself (deploy, Merge). */
  runBy:"runner"|"board"; runsModel:boolean;
  /** The run records the step on the spec's status file (`4-status.md`, its Workflow steps completed line). */
  writesStatus:boolean;
  /** A merge with the default branch that conflicts is handed to the step open, to resolve as its first work, instead of refusing the run. */
  receivesConflict:boolean; runsTests:boolean; runsReview:boolean;
  /** A running job of this step counts against the board's limit on steps running at once (`maxConcurrent`). */
  takesSlot:boolean;
  /** The job is shown as a card of its own on the Jobs tab, not only as a phase on a spec's row. */
  ownRow:boolean; phaseOrder:number|null;
  /** The step is a phase a reader can choose to run on a spec's row (Analyze, Implement, Archive). */
  phaseControl:boolean; dependencyGated:boolean }
const keys=["runsModel","writesStatus","receivesConflict","runsTests","runsReview","takesSlot","ownRow","phaseControl","dependencyGated"] as const;
export function parseWorkflowSteps(value:unknown):readonly WorkflowStepRecord[]{if(!value||typeof value!=="object"||!Array.isArray((value as {steps?:unknown}).steps))throw new Error("invalid workflow manifest");if((value as {steps:unknown[]}).steps.length===0)throw new Error("workflow steps are empty");const seen=new Set<string>();return (value as {steps:unknown[]}).steps.map((v,i)=>{const r=v as Partial<WorkflowStepRecord>|null;const name=typeof r?.name==="string"&&r.name?r.name:`entry ${i+1}`;if(!r||typeof r.name!=="string"||!r.name||(r.runBy!=="runner"&&r.runBy!=="board")||keys.some(k=>typeof r[k]!=="boolean")||(r.phaseOrder!==null&&(typeof r.phaseOrder!=="number"||r.phaseOrder<=0)))throw new Error(`invalid workflow step ${name}`);if(seen.has(name))throw new Error(`duplicate workflow step ${name}`);seen.add(name);return r as WorkflowStepRecord;});}
export const WORKFLOW_STEP_RECORDS=parseWorkflowSteps(data);export const workflowStep=(name:string)=>WORKFLOW_STEP_RECORDS.find(s=>s.name===name);export const requireWorkflowStep=(name:string)=>{const s=workflowStep(name);if(!s)throw new Error(`unknown workflow step ${name}`);return s;};export const workflowArc=(steps:readonly WorkflowStepRecord[]=WORKFLOW_STEP_RECORDS)=>steps.filter(s=>s.phaseOrder!==null).sort((a,b)=>a.phaseOrder!-b.phaseOrder!);export const workflowControls=(steps:readonly WorkflowStepRecord[]=WORKFLOW_STEP_RECORDS)=>workflowArc(steps).filter(s=>s.phaseControl);export const WORKFLOW_ARC_RETIRED=[...data.workflowArcRetired];
