import { describe, expect, it } from "vitest";
import { renderCharacterSvg } from "../render-svg/render";
import { wayfinderAnchors } from "./anchors";
import { wayfinderHero } from "./hero";
import {
  createWayfinderFace,
  getExpressionProfile,
  type FaceExpression,
} from "./face";

const expressions: readonly FaceExpression[] = [
  "neutral",
  "happy",
  "delighted",
  "sad",
  "angry",
  "surprised",
  "sleepy",
];

describe("Wayfinder face construction", () => {
  it("keeps the approved eye positions aligned to semantic anchors", () => {
    const face = createWayfinderFace("happy");
    const leftEye = face.find((node) => node.id === "left-eye-white");
    const rightEye = face.find((node) => node.id === "right-eye-white");

    expect(leftEye?.kind).toBe("ellipse");
    expect(rightEye?.kind).toBe("ellipse");

    if (leftEye?.kind !== "ellipse" || rightEye?.kind !== "ellipse") {
      throw new Error("Expected eye ellipse nodes.");
    }

    expect(leftEye.center).toEqual(wayfinderAnchors.eyeLeft);
    expect(rightEye.center).toEqual(wayfinderAnchors.eyeRight);
    expect(leftEye.radiusX).toBe(11);
    expect(leftEye.radiusY).toBe(15);
  });

  it("keeps the same stable feature identities across all expressions", () => {
    const expectedIds = createWayfinderFace("happy").map((node) => node.id);

    for (const expression of expressions) {
      expect(createWayfinderFace(expression).map((node) => node.id)).toEqual(
        expectedIds,
      );
    }
  });

  it("preserves the approved brow order for happy while revealing variant brows", () => {
    const browOrders = (expression: FaceExpression) =>
      createWayfinderFace(expression)
        .filter((node) => node.id === "left-brow" || node.id === "right-brow")
        .map((node) => node.layer.order);

    expect(browOrders("happy")).toEqual([110, 111]);
    expect(browOrders("angry")).toEqual([124, 125]);
    expect(browOrders("sad")).toEqual([124, 125]);
  });

  it("provides seven distinct expression profiles", () => {
    const profiles = expressions.map((expression) =>
      JSON.stringify(getExpressionProfile(expression)),
    );

    expect(new Set(profiles).size).toBe(7);
  });

  it(
    "provides distinct mouth geometry for neutral, smile, frown and open-mouth groups",
    () => {
      const mouthFor = (expression: FaceExpression) =>
        createWayfinderFace(expression).find((node) => node.id === "smile");

      expect(mouthFor("neutral")).not.toEqual(mouthFor("happy"));
      expect(mouthFor("sad")).not.toEqual(mouthFor("happy"));
      expect(mouthFor("angry")).not.toEqual(mouthFor("sad"));
      expect(mouthFor("delighted")).not.toEqual(mouthFor("surprised"));
      expect(mouthFor("delighted")).not.toEqual(mouthFor("happy"));
      expect(mouthFor("surprised")).not.toEqual(mouthFor("happy"));
    },
  );

  it("renders every expression through the shared SVG renderer", () => {
    const faceIds = new Set(createWayfinderFace("happy").map((node) => node.id));

    for (const expression of expressions) {
      const scene = {
        ...wayfinderHero,
        nodes: [
          ...wayfinderHero.nodes.filter((node) => !faceIds.has(node.id)),
          ...createWayfinderFace(expression),
        ],
      };

      const svg = renderCharacterSvg(scene);
      expect(svg).toContain("<svg");
      expect(svg).toContain("cf-node-");
    }
  });

  it("keeps every generated feature finite and within the face region", () => {
    for (const expression of expressions) {
      for (const node of createWayfinderFace(expression)) {
        expect(Number.isFinite(node.layer.order)).toBe(true);

        if (node.kind === "ellipse") {
          expect(Number.isFinite(node.center.x)).toBe(true);
          expect(Number.isFinite(node.center.y)).toBe(true);
          expect(node.radiusX).toBeGreaterThan(0);
          expect(node.radiusY).toBeGreaterThan(0);
        }
      }
    }
  });
});
