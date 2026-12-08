import { describe, expect, it } from "vitest";
import { wayfinderAnchors } from "./anchors";
import { createWayfinderAccessories } from "./accessories";

describe("Wayfinder accessories", () => {
  it("preserves the satchel's stable nodes and draw order", () => {
    const nodes = createWayfinderAccessories();

    expect(nodes.map((node) => node.id)).toEqual([
      "satchel-strap",
      "satchel",
      "satchel-flap",
      "satchel-button",
    ]);
    expect(nodes.map((node) => node.layer.order)).toEqual([
      140,
      141,
      142,
      143,
    ]);
  });

  it("positions the satchel button from its semantic center anchor", () => {
    const [strap, bag, flap, button] = createWayfinderAccessories();

    expect(strap.kind).toBe("rounded-rect");
    expect(bag.kind).toBe("rounded-rect");
    expect(flap.kind).toBe("rounded-rect");
    expect(button.kind).toBe("ellipse");
    if (button.kind === "ellipse") {
      expect(button.center).toEqual({
        x: wayfinderAnchors.satchelCenter.x,
        y: wayfinderAnchors.satchelCenter.y - 2,
      });
    }
  });

  it("keeps all accessory geometry finite", () => {
    for (const node of createWayfinderAccessories()) {
      if (node.kind === "rounded-rect") {
        expect(
          Object.values(node.rect).every(Number.isFinite),
        ).toBe(true);
      } else if (node.kind === "ellipse") {
        expect(Number.isFinite(node.center.x)).toBe(true);
        expect(Number.isFinite(node.center.y)).toBe(true);
      }
    }
  });
});
