import { describe, expect, it } from "vitest";
import {
  boundsFromPoints,
  expandBounds,
  formatNumber,
  intersectBounds,
  multiplyTransforms,
  rect,
  rotation,
  scaling,
  transformBounds,
  transformPoint,
  translation,
  unionBounds,
} from "./geometry";

describe("geometry primitives", () => {
  it("returns null for an empty point collection", () => {
    expect(boundsFromPoints([])).toBeNull();
  });

  it("calculates bounds across positive and negative coordinates", () => {
    expect(
      boundsFromPoints([
        { x: -12, y: 8 },
        { x: 4, y: -6 },
        { x: 2, y: 3 },
      ]),
    ).toEqual({ x: -12, y: -6, width: 16, height: 14 });
  });

  it("unions bounds and ignores empty entries", () => {
    expect(
      unionBounds(
        null,
        { x: -4, y: 2, width: 8, height: 3 },
        { x: 3, y: -5, width: 4, height: 10 },
      ),
    ).toEqual({ x: -4, y: -5, width: 11, height: 10 });
    expect(unionBounds(null, null)).toBeNull();
  });

  it("intersects bounds and returns null for disjoint rectangles", () => {
    expect(
      intersectBounds(
        { x: 0, y: 0, width: 10, height: 10 },
        { x: 4, y: 6, width: 10, height: 8 },
      ),
    ).toEqual({ x: 4, y: 6, width: 6, height: 4 });
    expect(
      intersectBounds(
        { x: 0, y: 0, width: 2, height: 2 },
        { x: 4, y: 4, width: 2, height: 2 },
      ),
    ).toBeNull();
  });

  it("expands bounds symmetrically", () => {
    expect(expandBounds({ x: 2, y: 3, width: 5, height: 7 }, 2)).toEqual({
      x: 0,
      y: 1,
      width: 9,
      height: 11,
    });
  });

  it("rejects negative rectangle dimensions and padding", () => {
    expect(() => rect(0, 0, -1, 2)).toThrow(RangeError);
    expect(() => expandBounds({ x: 0, y: 0, width: 1, height: 1 }, -1)).toThrow(
      RangeError,
    );
  });
});

describe("affine transforms", () => {
  it("translates points", () => {
    expect(transformPoint({ x: 2, y: 5 }, translation(-3, 4))).toEqual({
      x: -1,
      y: 9,
    });
  });

  it("composes transforms in documented application order", () => {
    const combined = multiplyTransforms(
      translation(10, 5),
      scaling(2, 3),
    );

    expect(transformPoint({ x: 2, y: 4 }, combined)).toEqual({ x: 14, y: 17 });
  });

  it("rotates and calculates the axis-aligned transformed bounds", () => {
    const bounds = transformBounds(
      { x: 0, y: 0, width: 10, height: 20 },
      rotation(Math.PI / 2),
    );

    expect(bounds.x).toBeCloseTo(-20);
    expect(bounds.y).toBeCloseTo(0);
    expect(bounds.width).toBeCloseTo(20);
    expect(bounds.height).toBeCloseTo(10);
  });

  it("supports non-uniform scaling", () => {
    expect(
      transformBounds({ x: 1, y: 2, width: 3, height: 4 }, scaling(2, 0.5)),
    ).toEqual({ x: 2, y: 1, width: 6, height: 2 });
  });
});

describe("canonical number formatting", () => {
  it("rounds to four decimals and removes trailing zeroes", () => {
    expect(formatNumber(1.234567)).toBe("1.2346");
    expect(formatNumber(4.5)).toBe("4.5");
    expect(formatNumber(8)).toBe("8");
  });

  it("normalizes negative zero", () => {
    expect(formatNumber(-0)).toBe("0");
    expect(formatNumber(-0.00001)).toBe("0");
  });

  it("rejects non-finite values and invalid precision", () => {
    expect(() => formatNumber(Number.NaN)).toThrow(RangeError);
    expect(() => formatNumber(Number.POSITIVE_INFINITY)).toThrow(RangeError);
    expect(() => formatNumber(1, 13)).toThrow(RangeError);
  });
});
