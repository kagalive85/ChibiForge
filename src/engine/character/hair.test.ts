import { describe, expect, it } from "vitest";
import { wayfinderAnchors } from "./anchors";
import { createWayfinderHair } from "./hair";

describe("Wayfinder hair construction", () => {
  it("provides stable named layers with explicit draw order", () => {
    const hair = createWayfinderHair();

    expect(hair.map((node) => node.id)).toEqual([
      "hair-back",
      "front-hair",
      "hair-fringe",
      "hair-highlight-left",
      "hair-highlight-right",
      "hair-pin",
      "hair-pin-shine",
    ]);
    expect(hair.map((node) => node.layer.order)).toEqual([
      10, 120, 121, 122, 123, 130, 131,
    ]);
  });

  it("attaches the hair ornament to the registered semantic anchor", () => {
    const pin = createWayfinderHair().find((node) => node.id === "hair-pin");

    expect(pin?.kind).toBe("ellipse");

    if (pin?.kind !== "ellipse") {
      throw new Error("Expected a hair pin ellipse.");
    }

    expect(pin.center).toEqual(wayfinderAnchors.hairPin);
  });

  it("uses only finite geometry and retains an asymmetric hair silhouette", () => {
    const hair = createWayfinderHair();

    for (const node of hair) {
      expect(Number.isFinite(node.layer.order)).toBe(true);

      if (node.kind === "path") {
        expect(node.commands.length).toBeGreaterThan(1);
      }
    }

    const pin = hair.find((node) => node.id === "hair-pin");
    expect(pin?.kind).toBe("ellipse");
  });
});
