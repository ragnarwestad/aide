import type { QueueStore } from "../../queue/queue.ts";
import type { ScheduleStore } from "../../queue/schedule-store.ts";
import { modelNamesOf, type NamedModel } from "../../queue/store/model-ids.ts";
import type { RunnableTool } from "../../queue/providers/tools.ts";

/** The models a page may offer, from the config, in the shape every model
 *  picker takes. A Claude alias that has run or been read by a provider's Models tab
 *  also carries `ranAs`: the id its newest run reported or Claude Code named,
 *  so an open picker can say what the alias gives today, and `named`: the
 *  name Claude Code gave it, kept beside the id. A choice named by
 *  its own id, another tool's choice and a stand-in carry none — for those
 *  the name already is the model. */
export function modelChoiceOptions(queue: Pick<QueueStore, "defaults" | "modelIds">, inUse: ReadonlySet<string> = new Set()): {
  name: string;
  tool?: RunnableTool;
  ranAs?: string;
  named?: NamedModel;
}[] {
  const names = modelNamesOf(queue.modelIds);
  const entries = Object.entries(queue.defaults.modelChoices ?? {});
  const versionOf = (name: string, choice: (typeof entries)[number][1]) =>
    choice.tool === "codex" ? /^gpt-(\d+(?:\.\d+)*)-(sol|astra|terra|luna)$/.exec(choice.model ?? name) : null;
  return entries.filter(([name, choice]) => {
    // An older version stays offered while something is set to it, so a
    // picker that shows that choice shows it under its own AI.
    const version = versionOf(name, choice);
    return !version || inUse.has(name) || !entries.some(([otherName, other]) => {
      const newer = versionOf(otherName, other);
      return newer?.[2] === version[2] && newer[1]!.localeCompare(version[1]!, "en", { numeric: true }) > 0;
    });
  }).map(([name, choice]) => {
    const claude = !choice.tool || choice.tool === "claude";
    const ranAs = claude ? queue.modelIds[name] : undefined;
    const named = claude ? names[name] : undefined;
    return {
      name,
      // Carried so the option can SAY which CLI it starts: two entries
      // that differ only in that would otherwise be two identical-looking
      // names in the same dropdown.
      ...(choice.tool ? { tool: choice.tool } : {}),
      ...(ranAs && ranAs !== name ? { ranAs } : {}),
      // The name Claude Code gave it, which `aliasLabel()` shows while its
      // id is still the one the choice gives.
      ...(named ? { named } : {}),
    };
  });
}

/** One place a model is set: a step's default, a project's own default for
 *  a step, a scheduled job, or a phase picked before it runs. */
export type ModelReference =
  | { source: "default"; model: string; step: string }
  | { source: "project"; model: string; step: string; project: string }
  | { source: "schedule"; model: string; project: string; job: string }
  | { source: "pending"; model: string; step: string; spec: string };

type ReferenceSources = {
  queue: Pick<QueueStore, "defaults" | "pendingModels">;
  scheduleStore: Pick<ScheduleStore, "list">;
  allowed: ReadonlySet<string>;
};

/** Every place a model is set, the one list both the pickers and a
 *  removal read: defaults, then projects and scheduled jobs by project
 *  name, then picked phases. */
export function modelReferences(ctx: ReferenceSources): ModelReference[] {
  const refs: ModelReference[] = [];
  for (const [step, model] of Object.entries(ctx.queue.defaults.model ?? {})) refs.push({ source: "default", model, step });
  const projects = Object.entries(ctx.queue.defaults.projectModels ?? {}).sort(([a], [b]) => a.localeCompare(b));
  for (const [project, own] of projects) {
    for (const [step, model] of Object.entries(own.model ?? {})) refs.push({ source: "project", model, step, project });
  }
  for (const project of [...ctx.allowed].sort()) {
    for (const entry of ctx.scheduleStore.list(project)) {
      if (entry.model) refs.push({ source: "schedule", model: entry.model, project, job: entry.name });
    }
  }
  for (const [spec, picks] of Object.entries(ctx.queue.pendingModels)) {
    for (const [step, model] of Object.entries(picks)) refs.push({ source: "pending", model, step, spec });
  }
  return refs;
}

/** The references that set `name`. A step's default, a project's own
 *  included, matches in any case; a scheduled job and a picked phase
 *  match only exactly. */
export function referencesTo(refs: readonly ModelReference[], name: string): ModelReference[] {
  return refs.filter((ref) =>
    ref.source === "default" || ref.source === "project" ? ref.model.toLowerCase() === name.toLowerCase() : ref.model === name);
}

/** Every model a step's default, a phase picked before it runs, or a
 *  scheduled job is set to. */
export function modelsInUse(ctx: ReferenceSources): Set<string> {
  return new Set(modelReferences(ctx).map((ref) => ref.model));
}
