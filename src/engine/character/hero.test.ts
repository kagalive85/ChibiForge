import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { getSceneBounds } from "../scene/bounds";
import { chibiClassicStyle } from "../style/chibi-classic";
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

  it("uses only semantic colors from the shared style palette", () => {
    const paletteColors = new Set(
      Object.values(chibiClassicStyle.palette.roles),
    );
    const sceneColors = JSON.stringify(wayfinderHero).match(
      /"color":"(#[0-9a-fA-F]{3,8})"/g,
    ) ?? [];

    expect(sceneColors.length).toBeGreaterThan(20);

    for (const serializedColor of sceneColors) {
      const color = serializedColor.slice(9, -1);
      expect(paletteColors.has(color)).toBe(true);
    }
  });

  it("preserves the approved pre-extraction SVG byte-for-byte", () => {
    const svg = renderCharacterSvg(createWayfinderHero(), {
      height: 840,
      padding: 28,
    });
    const digest = createHash("sha256").update(svg).digest("hex");

    expect(digest).toBe(
      "a23a89982013f497040f954230bf58deb096997266409b5e2508491007698e6e",
    );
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
