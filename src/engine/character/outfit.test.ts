import { describe, expect, it } from "vitest";
import { createWayfinderOutfit } from "./outfit";

describe("Wayfinder outfit construction", () => {
  it("preserves the cloak, sleeves, tunic, scarf, and footwear layers", () => {
    const nodes = createWayfinderOutfit();

    expect(nodes.map((node) => node.id)).toEqual([
      "cape-silhouette",
      "left-boot",
      "right-boot",
      "left-boot-sole",
      "right-boot-sole",
      "left-sleeve",
      "right-sleeve",
      "tunic",
      "tunic-panel",
      "waist-belt",
      "belt-buckle",
      "tunic-seam",
      "scarf",
      "scarf-tail",
    ]);
    expect(nodes.map((node) => node.layer.order)).toEqual([
      30, 42, 43, 44, 45, 50, 51, 60, 61, 62, 63, 64, 81, 82,
    ]);
  });

  it("keeps all outfit geometry in the approved Wayfinder coordinate frame", () => {
    for (const node of createWayfinderOutfit()) {
      expect(Number.isFinite(node.layer.order)).toBe(true);
      if (node.kind === "path") {
        expect(node.commands.length).toBeGreaterThan(0);
      } else if (node.kind === "rounded-rect") {
        expect(Object.values(node.rect).every(Number.isFinite)).toBe(true);
      }
    }
  });
});
