// The board's own Deploy: the dialog its button asks through.

import { t, type Language } from "../../../i18n";
import { progressDialog } from "../../ui/components";

/** The board's own Deploy asks first, and its OK queues the deploy job; the
 *  page then goes to the Running tab, where the job is followed. */
export function deployAskDialog(lang: Language, project: string, id: string): string {
  return progressDialog(lang, {
    id,
    title: t(lang, "deploy.title"),
    ask: {
      title: t(lang, "deploy.askTitle", { project }),
      sentence: t(lang, "deploy.askSentence"),
      ok: { variant: "primary", pending: t(lang, "deploy.title") },
      post: { action: `/api/queue/projects/${encodeURIComponent(project)}/deploy` },
      queuesJob: true,
    },
  });
}
