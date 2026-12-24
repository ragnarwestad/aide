// The light/dark rule both document bundles follow: an explicit theme on
// <html> wins, else the system preference, and the class follows either
// change live.

import { describe, expect, test } from "bun:test";
import { Window } from "happy-dom";
import { currentTheme, followTheme } from "../../src/spec-editor/follow-theme.ts";

describe("currentTheme", () => {
  test("an explicit theme wins over the system preference", () => {
    expect(currentTheme("light", true)).toBe("light");
    expect(currentTheme("dark", false)).toBe("dark");
  });

  test("with no explicit theme, the system preference decides", () => {
    expect(currentTheme(undefined, true)).toBe("dark");
    expect(currentTheme(undefined, false)).toBe("light");
  });
});

describe("followTheme", () => {
  function setup(systemDark: boolean) {
    const window = new Window();
    const document = window.document;
    const target = document.createElement("div");
    document.body.appendChild(target);
    const preference = Object.assign(new window.EventTarget(), { matches: systemDark });
    followTheme(target as unknown as Element, document.documentElement as unknown as HTMLElement,
      preference as unknown as Pick<MediaQueryList, "matches" | "addEventListener">);
    const isDark = () => target.classList.contains("toastui-editor-dark");
    const flipSystem = (dark: boolean) => {
      preference.matches = dark;
      preference.dispatchEvent(new window.Event("change"));
    };
    return { window, root: document.documentElement, isDark, flipSystem };
  }

  test("follows the system preference as it changes while no theme is chosen", () => {
    const { isDark, flipSystem } = setup(true);
    expect(isDark()).toBe(true);
    flipSystem(false);
    expect(isDark()).toBe(false);
  });

  test("follows a theme chosen on the page while it stays open, over the system preference", async () => {
    const { window, root, isDark, flipSystem } = setup(false);
    root.dataset.theme = "dark";
    await window.happyDOM.waitUntilComplete();
    await new Promise((r) => setTimeout(r, 0));
    expect(isDark()).toBe(true);
    flipSystem(false);
    expect(isDark()).toBe(true);
  });
});
