import { t, type Language } from "../i18n";
import { stepLabel } from "./step-label.ts";

/** "analyze" → "analyzing"/"analyserer" — a per-step, per-language
 *  table. A rule built on `stepLabel(step) + "ing"` has no Norwegian
 *  equivalent, so the table is keyed by the step ID, not by
 *  `stepLabel`'s output, and entirely decoupled from it — so it can
 *  carry a real Norwegian verb without touching `STEP_LABELS` or any
 *  page that reads it, `job-page.ts` included.
 *
 *  A step no table names falls back to the English suffix rule, in
 *  English regardless of `lang`: a test pins that every member of
 *  `WORKFLOW_STEPS` has an entry in every language's table, so an
 *  omission fails `make test` rather than surfacing only in
 *  production. */
export const GERUND_EN: Record<string, string> = {
  create: "Creating", analyze: "Analyzing", implement: "Implementing", archive: "Archiving",
  explore: "Exploring", reopen: "Reopening", reset: "Resetting",
  schedule: t("en", "list.state.running"), close: "Closing", deploy: "Deploying", land: "Merging", cleanup: "Cleaning up",
};
export const GERUND_NB: Record<string, string> = {
  create: "Oppretter", analyze: "Analyserer", implement: "Implementerer", archive: "Arkiverer",
  explore: "Utforsker", reopen: "Gjenåpner", reset: "Tilbakestiller",
  schedule: t("nb", "list.state.running"), close: "Lukker", deploy: "Deployer", land: "Slår sammen", cleanup: "Rydder opp",
};
export const GERUND_ES: Record<string, string> = {
  create: "Creando", analyze: "Analizando", implement: "Implementando", archive: "Archivando",
  explore: "Explorando", reopen: "Reabriendo", reset: "Restableciendo",
  schedule: t("es", "list.state.running"), close: "Cerrando", deploy: "Desplegando", land: "Integrando", cleanup: "Limpiando",
};
export const GERUND_DE: Record<string, string> = {
  create: "Erstellt", analyze: "Analysiert", implement: "Implementiert", archive: "Archiviert",
  explore: "Erkundet", reopen: "Öffnet erneut", reset: "Setzt zurück",
  schedule: t("de", "list.state.running"), close: "Schließt", deploy: "Stellt bereit", land: "Führt zusammen", cleanup: "Bereinigt",
};
export const GERUND_FR: Record<string, string> = {
  create: "Crée", analyze: "Analyse", implement: "Implémente", archive: "Archive",
  explore: "Explore", reopen: "Rouvre", reset: "Réinitialise",
  schedule: t("fr", "list.state.running"), close: "Ferme", deploy: "Déploie", land: "Fusionne", cleanup: "Nettoie",
};
const GERUND_TABLES: Partial<Record<Language, Record<string, string>>> = {
  nb: GERUND_NB, es: GERUND_ES, de: GERUND_DE, fr: GERUND_FR,
};
export function gerund(lang: Language, step: string): string {
  const table = GERUND_TABLES[lang] ?? GERUND_EN;
  if (table[step]) return table[step]!;
  const label = stepLabel(step);
  return label.endsWith("e") ? `${label.slice(0, -1)}ing` : `${label}ing`;
}

/** The rule itself: the index of the step a landing belongs to, from the
 *  three fields that name it. Exported so a caller with a raw
 *  `Job` (`queue/store.ts`) rather than a `QueueRowView` can apply the
 *  same rule `landingStep` (`render/ui/job-state/resting.ts`) uses,
 *  without a type it does not have. */
export function landingStepIndex(state: string, stepIndex: number): number {
  return state === "queued" ? stepIndex - 1 : stepIndex;
}
