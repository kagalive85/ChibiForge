import { describe, expect, it } from "vitest";
import { wayfinderAnchors } from "./anchors";
import { createWayfinderBody } from "./body";

describe("Wayfinder body foundation", () => {
  it("keeps the fixed body and limb node identities and draw order", () => {
    const nodes = createWayfinderBody();

    expect(nodes.map((node) => node.id)).toEqual([
      "ground-shadow",
      "left-trouser",
      "right-trouser",
      "left-hand",
      "right-hand",
      "neck",
    ]);
    expect(nodes.map((node) => node.layer.order)).toEqual([
      0, 40, 41, 70, 71, 80,
    ]);
  });

  it("aligns hands and neck to the semantic anchor registry", () => {
    const nodes = createWayfinderBody();
    const leftHand = nodes.find((node) => node.id === "left-hand");
    const rightHand = nodes.find((node) => node.id === "right-hand");
    const neck = nodes.find((node) => node.id === "neck");

    if (leftHand?.kind !== "ellipse" || rightHand?.kind !== "ellipse") {
      throw new Error("Expected hand ellipse nodes.");
    }
    if (neck?.kind !== "rounded-rect") {
      throw new Error("Expected neck rounded rectangle.");
    }

    expect(leftHand.center).toEqual(wayfinderAnchors.handLeft);
    expect(rightHand.center).toEqual(wayfinderAnchors.handRight);
    expect(neck.rect.x + neck.rect.width / 2).toBe(
      wayfinderAnchors.neckCenter.x,
    );
    expect(neck.rect.y + neck.rect.height / 2).toBe(
      wayfinderAnchors.neckCenter.y,
    );
  });

  it("contains finite body geometry", () => {
    for (const node of createWayfinderBody()) {
      if (node.kind === "ellipse") {
        expect(Number.isFinite(node.center.x)).toBe(true);
        expect(Number.isFinite(node.center.y)).toBe(true);
      } else if (node.kind === "rounded-rect") {
        expect(Object.values(node.rect).every(Number.isFinite)).toBe(true);
      } else if (node.kind === "path") {
        expect(node.commands.length).toBeGreaterThan(0);
      }
    }
  });
});
