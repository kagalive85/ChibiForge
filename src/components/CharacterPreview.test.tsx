import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CharacterPreview from "./CharacterPreview";

describe("CharacterPreview expression controls", () => {
  it("renders all seven named presets with happy as the default", () => {
    const markup = renderToStaticMarkup(createElement(CharacterPreview));

    expect(markup).toContain('aria-label="Character expression"');
    expect(markup).toContain(
      'aria-label="The Wayfinder character with a happy expression"',
    );

    for (const expression of [
      "happy",
      "neutral",
      "delighted",
      "sad",
      "angry",
      "surprised",
      "sleepy",
    ]) {
      expect(markup).toContain(`>${expression}</button>`);
    }
  });
});
