import { describe, expect, it } from "vitest";
import { getSceneBounds } from "../scene/bounds";
import { renderCharacterSvg } from "../render-svg/render";
import { countHeroParts, createWayfinderHero, wayfinderHero } from "./hero";

describe("Wayfinder hero fixture", () => {
  it("is a renderer-neutral, versioned chibi-classic scene", () => {
    expect(wayfinderHero.schemaVersion).toBe(1);
    expect(wayfinderHero.styleId).toBe("chibi-classic");
    expect(wayfinderHero.styleVersion).toBe(1);
    expect(countHeroParts()).toBeGreaterThan(35);
  });

  it("has stable unique node IDs and useful visual bounds", () => {
    const ids = wayfinderHero.nodes.map((node) => node.id);
    expect(new Set(ids).size).toBe(ids.length);

    const bounds = getSceneBounds(wayfinderHero);
    expect(bounds).not.toBeNull();
    expect(bounds?.width).toBeGreaterThan(100);
    expect(bounds?.height).toBeGreaterThan(150);
  });

  it("renders to deterministic SVG from the shared scene", () => {
    const first = renderCharacterSvg(createWayfinderHero());
    const second = renderCharacterSvg(createWayfinderHero());

    expect(first).toBe(second);
    expect(first).toContain("<svg");
    expect(first).toContain("cf-node-73-6d-69-6c-65");
    expect(first).toContain("cf-node-");
  });
});
