// The light/dark rule a spec's document view follows, shared by the
// editable bundle (spec-editor/index.ts) and the read-only one
// (spec-viewer-client.ts). Each bundle imports it, so each ships its own copy.
// The library's own `theme` option is read at construction only, and this
// dashboard's theme changes live with no reload (`theme-script.ts`), so the
// dark class is kept in step by hand.

/** Media query list as far as the rule reads it. */
export type DarkPreference = Pick<MediaQueryList, "matches" | "addEventListener">;

/** The same "auto" rule `theme-script.ts` encodes: an explicit `data-theme`
 *  on `<html>` wins, and its absence means "follow the system". */
export const currentTheme = (explicit: string | undefined, prefersDark: boolean): string =>
  explicit ?? (prefersDark ? "dark" : "light");

/** Keep `toastui-editor-dark` on `target` while the theme is dark: now, when
 *  `theme-script.ts` sets `data-theme` on `root`, and when the system
 *  preference flips under a reader on "auto". */
export function followTheme(
  target: Element,
  root: HTMLElement = document.documentElement,
  prefersDark: DarkPreference = window.matchMedia("(prefers-color-scheme: dark)"),
): void {
  const apply = (): void => {
    target.classList.toggle("toastui-editor-dark", currentTheme(root.dataset.theme, prefersDark.matches) === "dark");
  };
  apply();
  const Observer = root.ownerDocument.defaultView?.MutationObserver ?? MutationObserver;
  new Observer(apply).observe(root, { attributeFilter: ["data-theme"] });
  prefersDark.addEventListener("change", apply);
}
