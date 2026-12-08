import { describe, expect, it } from "vitest";
import { sortSceneNodes, walkSceneNodes } from "./order";
import type { SceneNode } from "./types";

describe("scene ordering", () => {
  it("sorts by layer order and uses stable IDs to break ties", () => {
    const nodes: SceneNode[] = [
      {
        kind: "ellipse",
        id: "z-face",
        layer: { id: "face", order: 20 },
        center: { x: 0, y: 0 },
        radiusX: 2,
        radiusY: 2,
      },
      {
        kind: "ellipse",
        id: "body",
        layer: { id: "body", order: 10 },
        center: { x: 0, y: 0 },
        radiusX: 2,
        radiusY: 2,
      },
      {
        kind: "ellipse",
        id: "a-face",
        layer: { id: "face", order: 20 },
        center: { x: 0, y: 0 },
        radiusX: 2,
        radiusY: 2,
      },
    ];

    expect(sortSceneNodes(nodes).map((node) => node.id)).toEqual([
      "body",
      "a-face",
      "z-face",
    ]);
    expect(nodes.map((node) => node.id)).toEqual(["z-face", "body", "a-face"]);
  });

  it("sorts children recursively without flattening group structure", () => {
    const group: SceneNode = {
      kind: "group",
      id: "character",
      layer: { id: "character", order: 0 },
      children: [
        {
          kind: "ellipse",
          id: "head",
          layer: { id: "head", order: 20 },
          center: { x: 0, y: 0 },
          radiusX: 4,
          radiusY: 4,
        },
        {
          kind: "ellipse",
          id: "body",
          layer: { id: "body", order: 10 },
          center: { x: 0, y: 0 },
          radiusX: 2,
          radiusY: 2,
        },
      ],
    };

    const sorted = sortSceneNodes([group]);
    expect(sorted[0]?.kind).toBe("group");

    if (sorted[0]?.kind !== "group") {
      throw new Error("Expected a group node.");
    }

    expect(sorted[0].children.map((node) => node.id)).toEqual(["body", "head"]);
    expect(group.children.map((node) => node.id)).toEqual(["head", "body"]);
  });

  it("walks nested nodes in deterministic depth-first order", () => {
    const group: SceneNode = {
      kind: "group",
      id: "character",
      layer: { id: "character", order: 0 },
      children: [
        {
          kind: "ellipse",
          id: "head",
          layer: { id: "head", order: 20 },
          center: { x: 0, y: 0 },
          radiusX: 4,
          radiusY: 4,
        },
        {
          kind: "ellipse",
          id: "body",
          layer: { id: "body", order: 10 },
          center: { x: 0, y: 0 },
          radiusX: 2,
          radiusY: 2,
        },
      ],
    };

    expect(walkSceneNodes([group]).map((node) => node.id)).toEqual([
      "character",
      "body",
      "head",
    ]);
  });

  it("produces a JSON-serializable scene tree", () => {
    const sorted = sortSceneNodes([
      {
        kind: "rounded-rect",
        id: "boot",
        layer: { id: "boots", order: 2 },
        rect: { x: 0, y: 0, width: 10, height: 6 },
        radius: 2,
      },
    ]);

    expect(() => JSON.stringify(sorted)).not.toThrow();
  });
});
