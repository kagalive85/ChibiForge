import { describe, expect, it } from "vitest";
import { getWayfinderAnchor, wayfinderAnchors } from "./anchors";

describe("Wayfinder semantic anchors", () => {
  it("provides stable attachment points in logical scene coordinates", () => {
    expect(getWayfinderAnchor("headCenter")).toEqual({ x: 120, y: 82 });
    expect(getWayfinderAnchor("shoulderLeft")).toEqual({ x: 84, y: 145 });
    expect(getWayfinderAnchor("footRight")).toEqual({ x: 140, y: 240 });
  });

  it("keeps every anchor finite and inside the character's logical frame", () => {
    for (const anchor of Object.values(wayfinderAnchors)) {
      expect(Number.isFinite(anchor.x)).toBe(true);
      expect(Number.isFinite(anchor.y)).toBe(true);
      expect(anchor.x).toBeGreaterThanOrEqual(0);
      expect(anchor.x).toBeLessThanOrEqual(240);
      expect(anchor.y).toBeGreaterThanOrEqual(0);
      expect(anchor.y).toBeLessThanOrEqual(260);
    }
  });

  it("keeps paired anchors mirrored around the character centerline", () => {
    expect(
      wayfinderAnchors.shoulderLeft.x + wayfinderAnchors.shoulderRight.x,
    ).toBe(240);
    expect(
      wayfinderAnchors.handLeft.x + wayfinderAnchors.handRight.x,
    ).toBe(240);
    expect(
      wayfinderAnchors.footLeft.x + wayfinderAnchors.footRight.x,
    ).toBe(240);
  });
});
