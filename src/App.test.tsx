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
    expect(markup).toContain("Character renderer not yet implemented");
  });
});
