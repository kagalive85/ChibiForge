import { describe, expect, it } from "vitest";
import { wayfinderAnchors } from "./anchors";
import { createWayfinderHead } from "./head";

describe("Wayfinder head construction", () => {
  it("provides stable head and ear layers in explicit draw order", () => {
    const head = createWayfinderHead();

    expect(head.map((node) => node.id)).toEqual([
      "ear-left",
      "ear-right",
      "ear-left-inner",
      "ear-right-inner",
      "head",
      "face-shade",
    ]);
    expect(head.map((node) => node.layer.order)).toEqual([
      20, 21, 22, 23, 90, 91,
    ]);
  });

  it("positions both ears from the semantic anchor registry", () => {
    const head = createWayfinderHead();
    const leftEar = head.find((node) => node.id === "ear-left");
    const rightEar = head.find((node) => node.id === "ear-right");

    expect(leftEar?.kind).toBe("ellipse");
    expect(rightEar?.kind).toBe("ellipse");

    if (leftEar?.kind !== "ellipse" || rightEar?.kind !== "ellipse") {
      throw new Error("Expected ear ellipse nodes.");
    }

    expect(leftEar.center).toEqual(wayfinderAnchors.earLeft);
    expect(rightEar.center).toEqual(wayfinderAnchors.earRight);
  });

  it("retains the head silhouette and lower-face shading as vector paths", () => {
    const head = createWayfinderHead();
    const silhouette = head.find((node) => node.id === "head");
    const shading = head.find((node) => node.id === "face-shade");

    expect(silhouette?.kind).toBe("path");
    expect(shading?.kind).toBe("path");
  });
});
