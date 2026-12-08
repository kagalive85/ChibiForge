import { describe, expect, it } from "vitest";
import { getPathBounds, getSceneBounds, getSceneNodeBounds } from "./bounds";
import type { CharacterScene, SceneNode } from "./types";

const layer = { id: "body", order: 10, label: "Body" };

describe("renderer-neutral scene bounds", () => {
  it("calculates ellipse bounds including stroke expansion", () => {
    const node: SceneNode = {
      kind: "ellipse",
      id: "head",
      layer,
      center: { x: 20, y: 30 },
      radiusX: 12,
      radiusY: 16,
      style: {
        fill: { kind: "solid", color: "#f0c8a0" },
        stroke: {
          paint: { kind: "solid", color: "#302b35" },
          width: 4,
          lineCap: "round",
          lineJoin: "round",
        },
      },
    };

    expect(getSceneNodeBounds(node)).toEqual({
      x: 6,
      y: 12,
      width: 28,
      height: 36,
    });
  });

  it("uses a conservative bound for cubic and quadratic path controls", () => {
    const node = {
      kind: "path",
      id: "hair-lock",
      layer,
      commands: [
        { type: "moveTo", x: 10, y: 20 },
        {
          type: "cubicTo",
          x1: 0,
          y1: 4,
          x2: 30,
          y2: 40,
          x: 20,
          y: 24,
        },
        { type: "quadraticTo", x1: 35, y1: 5, x: 15, y: 12 },
        { type: "close" },
      ],
    } satisfies SceneNode;

    expect(getPathBounds(node)).toEqual({
      x: 0,
      y: 4,
      width: 35,
      height: 36,
    });
  });

  it("applies node transforms to its local bounds", () => {
    const node: SceneNode = {
      kind: "rounded-rect",
      id: "boot",
      layer,
      rect: { x: 2, y: 4, width: 10, height: 6 },
      radius: 2,
      transform: {
        a: 1,
        b: 0,
        c: 0,
        d: 1,
        e: -5,
        f: 8,
      },
    };

    expect(getSceneNodeBounds(node)).toEqual({
      x: -3,
      y: 12,
      width: 10,
      height: 6,
    });
  });

  it("unions child bounds and respects group clipping and transforms", () => {
    const scene: CharacterScene = {
      schemaVersion: 1,
      styleId: "chibi-classic",
      styleVersion: 1,
      nodes: [
        {
          kind: "group",
          id: "character",
          layer,
          clip: { x: 0, y: 0, width: 50, height: 50 },
          transform: {
            a: 1,
            b: 0,
            c: 0,
            d: 1,
            e: 5,
            f: -2,
          },
          children: [
            {
              kind: "ellipse",
              id: "head",
              layer,
              center: { x: 20, y: 20 },
              radiusX: 10,
              radiusY: 12,
            },
            {
              kind: "rounded-rect",
              id: "body",
              layer: { id: "body", order: 20 },
              rect: { x: 15, y: 28, width: 20, height: 18 },
              radius: 4,
            },
          ],
        },
      ],
    };

    expect(getSceneBounds(scene)).toEqual({
      x: 15,
      y: 6,
      width: 25,
      height: 38,
    });
  });

  it("returns null for an empty scene and an empty path", () => {
    const scene: CharacterScene = {
      schemaVersion: 1,
      styleId: "chibi-classic",
      styleVersion: 1,
      nodes: [],
    };

    expect(getSceneBounds(scene)).toBeNull();
    expect(
      getPathBounds({
        kind: "path",
        id: "empty",
        layer,
        commands: [],
      }),
    ).toBeNull();
  });

  it("rejects invalid radii and stroke widths", () => {
    expect(() =>
      getSceneNodeBounds({
        kind: "ellipse",
        id: "bad-ellipse",
        layer,
        center: { x: 0, y: 0 },
        radiusX: -1,
        radiusY: 2,
      }),
    ).toThrow(RangeError);

    expect(() =>
      getSceneNodeBounds({
        kind: "rounded-rect",
        id: "bad-rect",
        layer,
        rect: { x: 0, y: 0, width: 4, height: 4 },
        radius: 3,
      }),
    ).toThrow(RangeError);

    expect(() =>
      getSceneNodeBounds({
        kind: "ellipse",
        id: "bad-stroke",
        layer,
        center: { x: 0, y: 0 },
        radiusX: 2,
        radiusY: 2,
        style: {
          stroke: {
            paint: { kind: "solid", color: "#000" },
            width: -1,
            lineCap: "round",
            lineJoin: "round",
          },
        },
      }),
    ).toThrow(RangeError);
  });
});
