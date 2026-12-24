// The English words for a bounded field's count, in one place: the message
// catalogue (`i18n/en.ts`) takes its `client.limit*` entries from here, and
// the browser script falls back to them where the page carries none. This
// file imports nothing, so the script's bundle gains these six strings and
// not the catalogue.

/** The count's sentences, `{n}`, `{bound}` and `{left}` filled in. */
export interface LimitWords {
  limitCount: string;
  limitLeft: string;
  limitOverOne: string;
  limitOver: string;
  limitDiscardedOne: string;
  limitDiscarded: string;
}

export const ENGLISH_LIMIT_WORDS = {
  limitCount: "{n} of {bound} characters",
  limitLeft: "{n} of {bound} characters, {left} left",
  limitOverOne: "{n} character too many — this field holds at most {bound}.",
  limitOver: "{n} characters too many — this field holds at most {bound}.",
  limitDiscardedOne: "{n} character did not fit and was discarded — this field holds at most {bound}.",
  limitDiscarded: "{n} characters did not fit and were discarded — this field holds at most {bound}.",
} as const satisfies LimitWords;
