import { describe, expect, it } from "vitest";
import { getSceneNodeBounds } from "../scene/bounds";
import type { SceneNode } from "../scene/types";
import { attachSceneNodesAtAnchor } from "./attachments";

describe("anchor-based scene attachment", () => {
  it("moves a source anchor to the target without mutating source geometry", () => {
    const source: SceneNode = {
      kind: "ellipse",
      id: "test-eye",
      layer: { id: "test-eye", order: 1 },
      center: { x: 10, y: 20 },
      radiusX: 2,
      radiusY: 3,
    };

    const attached = attachSceneNodesAtAnchor(
      [source],
      { x: 10, y: 20 },
      { x: 50, y: 70 },
    );
    const node = attached[0];

    expect(source.transform).toBeUndefined();
    expect(source.kind).toBe("ellipse");
    expect(node?.transform).toEqual({
      a: 1,
      b: 0,
      c: 0,
      d: 1,
      e: 40,
      f: 50,
    });
    expect(getSceneNodeBounds(node!)).toEqual({
      x: 48,
      y: 67,
      width: 4,
      height: 6,
    });
  });

  it("composes attachment translation with an existing local transform", () => {
    const source: SceneNode = {
      kind: "ellipse",
      id: "scaled-eye",
      layer: { id: "scaled-eye", order: 1 },
      center: { x: 10, y: 20 },
      radiusX: 2,
      radiusY: 3,
      transform: {
        a: 2,
        b: 0,
        c: 0,
        d: 2,
        e: 0,
        f: 0,
      },
    };

    const [attached] = attachSceneNodesAtAnchor(
      [source],
      { x: 10, y: 20 },
      { x: 50, y: 70 },
    );

    expect(attached?.transform).toEqual({
      a: 2,
      b: 0,
      c: 0,
      d: 2,
      e: 40,
      f: 50,
    });
  });

  it("applies one transform at a group root", () => {
    const group: SceneNode = {
      kind: "group",
      id: "part-group",
      layer: { id: "part-group", order: 1 },
      children: [
        {
          kind: "ellipse",
          id: "child-ellipse",
          layer: { id: "child-ellipse", order: 2 },
          center: { x: 10, y: 20 },
          radiusX: 1,
          radiusY: 1,
        },
      ],
    };

    const [attached] = attachSceneNodesAtAnchor(
      [group],
      { x: 10, y: 20 },
      { x: 30, y: 45 },
    );

    expect(attached?.kind).toBe("group");
    expect(attached?.transform?.e).toBe(20);
    expect(attached?.transform?.f).toBe(25);
    if (attached?.kind === "group") {
      expect(attached.children[0]?.transform).toBeUndefined();
    }
  });

  it("rejects non-finite anchor coordinates", () => {
    expect(() =>
      attachSceneNodesAtAnchor([], { x: Number.NaN, y: 0 }, { x: 0, y: 0 }),
    ).toThrow(RangeError);
  });
});
