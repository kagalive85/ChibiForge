import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("ChibiForge workshop shell", () => {
  it("renders the project identity and current milestone sequence", () => {
    const markup = renderToStaticMarkup(<App />);

    expect(markup).toContain("Art,");
    expect(markup).toContain("engineered.");
    expect(markup).toContain("Rendering foundation");
    expect(markup).toContain("Hero character");
    expect(markup).toContain("Controlled variation");
    expect(markup).toContain("The Wayfinder");
    expect(markup).toContain("Export SVG");
    expect(markup).toContain("Export PNG");
    expect(markup).toContain("Thumbnail");
    expect(markup).toContain("UI size");
    expect(markup).toContain("Detail");
  });
});
