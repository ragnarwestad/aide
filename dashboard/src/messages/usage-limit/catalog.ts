import type { MessageEntry } from "../types.ts";

export const USAGE_LIMIT_CATALOG = {
  "runner.waitTakenOver": {
    en: "did not start again: a newer job for this spec took over {step} after the usage limit stopped it",
    nb: "startet ikke igjen: en nyere jobb for denne specen tok over {step} etter at bruksgrensen stoppet den",
    es: "no se reinició: un trabajo más reciente de esta spec se encargó de {step} después de que el límite de uso lo detuviera",
    de: "startete nicht erneut: ein neuerer Job für diese Spec hat {step} übernommen, nachdem das Nutzungslimit ihn gestoppt hatte",
    fr: "n’a pas redémarré : un job plus récent pour cette spec a repris {step} après que la limite d’utilisation l’a arrêté",
    statement: "the newer job runs the step — nothing to press",
  },
  "runner.usageLimitHeld": {
    en: "held back: waits for {provider}'s usage limit — it starts at {at}",
    nb: "holdt tilbake: venter på bruksgrensen til {provider} — den starter kl. {at}",
    es: "retenido: espera el límite de uso de {provider} — empieza a las {at}",
    de: "zurückgehalten: wartet auf das Nutzungslimit von {provider} — es startet um {at}",
    fr: "retenu : attend la limite d'utilisation de {provider} — cela démarre à {at}",
    statement: "starts by itself when the limit resets — nothing to press",
  },
  "runner.usageLimitHeldNoReset": {
    en: "held back: waits for {provider}'s usage limit — {provider} did not say when it resets, so the board tries again at {at}",
    nb: "holdt tilbake: venter på bruksgrensen til {provider} — {provider} sa ikke når den nullstilles, så dashbordet prøver igjen kl. {at}",
    es: "retenido: espera el límite de uso de {provider} — {provider} no dijo cuándo se restablece, así que el dashboard lo intenta de nuevo a las {at}",
    de: "zurückgehalten: wartet auf das Nutzungslimit von {provider} — {provider} hat nicht gesagt, wann es zurückgesetzt wird, daher versucht das Dashboard es erneut um {at}",
    fr: "retenu : attend la limite d'utilisation de {provider} — {provider} n'a pas dit quand elle se réinitialise, donc le dashboard réessaie à {at}",
    statement: "the board tries again by itself — nothing to press",
  },
  "runner.usageLimitHeldProbe": {
    en: "held back: waits for {provider}'s usage limit — {provider} did not say when it resets; the board tried again at {at}, and this starts once that step has run",
    nb: "holdt tilbake: venter på bruksgrensen til {provider} — {provider} sa ikke når den nullstilles; dashbordet prøvde igjen kl. {at}, og dette starter når det steget har kjørt",
    es: "retenido: espera el límite de uso de {provider} — {provider} no dijo cuándo se restablece; el dashboard lo intentó de nuevo a las {at}, y esto empieza cuando ese paso haya terminado",
    de: "zurückgehalten: wartet auf das Nutzungslimit von {provider} — {provider} hat nicht gesagt, wann es zurückgesetzt wird; das Dashboard hat es erneut um {at} versucht, und das startet, sobald dieser Schritt gelaufen ist",
    fr: "retenu : attend la limite d'utilisation de {provider} — {provider} n'a pas dit quand elle se réinitialise ; le dashboard a réessayé à {at}, et cela démarre une fois cette étape exécutée",
    statement: "starts by itself once the step that was tried has run — nothing to press",
  },
  "runner.usageLimitRestarts": {
    en: "{who}: {limit} is used up — {step} starts again by itself at {at}",
    nb: "{who}: {limit} er brukt opp — {step} starter av seg selv igjen kl. {at}",
    es: "{who}: {limit} está agotado — {step} se reinicia solo a las {at}",
    de: "{who}: {limit} ist aufgebraucht — {step} startet von selbst neu um {at}",
    fr: "{who} : {limit} est épuisé — {step} redémarre de lui-même à {at}",
    statement: "the board restarts the same step automatically",
  },
  "runner.usageLimitRestartsNoReset": {
    en: "{who}: {limit} is used up, and the AI did not say when it resets — {step} starts again by itself when the board tries again at {at}",
    nb: "{who}: {limit} er brukt opp, og AI-en sa ikke når den nullstilles — {step} starter av seg selv igjen når dashbordet prøver på nytt kl. {at}",
    es: "{who}: {limit} está agotado, y la IA no dijo cuándo se restablece — {step} se reinicia solo cuando el dashboard lo intente de nuevo a las {at}",
    de: "{who}: {limit} ist aufgebraucht, und die KI hat nicht gesagt, wann es zurückgesetzt wird — {step} startet von selbst neu, wenn das Dashboard es erneut versucht um {at}",
    fr: "{who} : {limit} est épuisé, et l'IA n'a pas dit quand elle se réinitialise — {step} redémarre de lui-même quand le dashboard réessaie à {at}",
    statement: "the board restarts the same step automatically",
  },
  "wordPhase.stopProviderLimit": {
    en: "the AI's usage limit was reached — the step starts again by itself once the limit resets",
    nb: "AI-ens bruksgrense ble nådd — steget starter av seg selv igjen når grensen er nullstilt",
    es: "se alcanzó el límite de uso de la IA — el paso se reinicia solo cuando se restablezca el límite",
    de: "das Nutzungslimit der KI wurde erreicht — der Schritt startet von selbst neu, sobald das Limit zurückgesetzt ist",
    fr: "la limite d'utilisation de l'IA a été atteinte — l'étape redémarre d'elle-même une fois la limite réinitialisée",
    statement: "starts again by itself when the limit resets — nothing to press",
  },
} as const satisfies Record<string, MessageEntry>;

/** The sentences a queued job is held with while its provider's usage
 *  limit holds it back (`usageLimitHolds`): the one list every reader that
 *  asks "is this job held by a usage limit?" checks a job's key against. */
export const USAGE_LIMIT_HOLD_KEYS = [
  "runner.usageLimitHeld", "runner.usageLimitHeldNoReset", "runner.usageLimitHeldProbe",
] as const satisfies readonly (keyof typeof USAGE_LIMIT_CATALOG)[];

/** One of the sentences a usage-limit hold puts on a queued job. */
export type UsageLimitHoldKey = (typeof USAGE_LIMIT_HOLD_KEYS)[number];

/** Whether a job's message key is one a usage-limit hold writes. */
export function isUsageLimitHoldKey(key: unknown): key is UsageLimitHoldKey {
  return (USAGE_LIMIT_HOLD_KEYS as readonly unknown[]).includes(key);
}
