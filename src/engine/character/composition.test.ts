import { describe, expect, it } from "vitest";
import { getSceneNodeBounds } from "../scene/bounds";
import { wayfinderAnchors } from "./anchors";
import {
  CharacterCompositionError,
  composeWayfinderCharacter,
  defaultWayfinderPartIds,
  resolveCharacterPartOrder,
  validateCharacterPartSelection,
  wayfinderComponentRegistry,
} from "./composition";

describe("Wayfinder component compatibility", () => {
  it("accepts the complete registered Wayfinder assembly", () => {
    expect(validateCharacterPartSelection(defaultWayfinderPartIds)).toEqual([]);
  });

  it("resolves the same component order regardless of selection order", () => {
    const forward = resolveCharacterPartOrder(defaultWayfinderPartIds).map(
      (part) => part.id,
    );
    const reverse = resolveCharacterPartOrder(
      [...defaultWayfinderPartIds].reverse(),
    ).map((part) => part.id);

    expect(reverse).toEqual(forward);
    expect(forward.indexOf("wayfinder-body")).toBeLessThan(
      forward.indexOf("wayfinder-head"),
    );
    expect(forward.indexOf("wayfinder-head")).toBeLessThan(
      forward.indexOf("wayfinder-face"),
    );
  });

  it("reports missing required parts and anchors", () => {
    const selected = defaultWayfinderPartIds.filter(
      (partId) => partId !== "wayfinder-head",
    );
    const issues = validateCharacterPartSelection(selected);

    expect(issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: "missing-part",
          partId: "wayfinder-face",
          relatedPartId: "wayfinder-head",
        }),
        expect.objectContaining({
          code: "missing-anchor",
          partId: "wayfinder-face",
          anchorId: "headCenter",
        }),
      ]),
    );
  });

  it("rejects duplicate slots, duplicate anchor providers and unknown IDs", () => {
    const duplicateBody = {
      ...wayfinderComponentRegistry["wayfinder-body"],
      id: "alternate-body",
      providesAnchors: ["neckCenter"] as const,
    };
    const registry = {
      ...wayfinderComponentRegistry,
      "alternate-body": duplicateBody,
    };
    const issues = validateCharacterPartSelection(
      ["wayfinder-body", "alternate-body", "unknown-part"],
      registry,
    );

    expect(issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: "duplicate-slot" }),
        expect.objectContaining({ code: "duplicate-anchor-provider" }),
        expect.objectContaining({
          code: "unknown-part",
          partId: "unknown-part",
        }),
      ]),
    );
  });

  it("accepts an explicit registry for curated part implementations", () => {
    const face = wayfinderComponentRegistry["wayfinder-face"];
    const registry = {
      ...wayfinderComponentRegistry,
      "wayfinder-face": {
        ...face,
        build: () => [],
      },
    };
    const scene = composeWayfinderCharacter(defaultWayfinderPartIds, registry);

    expect(scene.nodes.some((node) => node.id === "smile")).toBe(false);
  });

  it("attaches local component geometry to a resolved semantic anchor", () => {
    const hair = wayfinderComponentRegistry["wayfinder-hair"];
    const registry = {
      ...wayfinderComponentRegistry,
      "wayfinder-hair": {
        ...hair,
        anchorPositions: {
          hairPin: { x: 5, y: 7 },
        },
        attachment: {
          sourceAnchor: { x: 5, y: 7 },
          targetAnchor: "headCenter" as const,
        },
        build: () => [
          {
            kind: "ellipse" as const,
            id: "local-hair-detail",
            layer: { id: "local-hair-detail", order: 120 },
            center: { x: 5, y: 7 },
            radiusX: 2,
            radiusY: 2,
          },
        ],
      },
    };
    const scene = composeWayfinderCharacter(defaultWayfinderPartIds, registry);
    const node = scene.nodes.find((candidate) => candidate.id === "local-hair-detail");

    expect(node?.kind).toBe("ellipse");
    if (node?.kind === "ellipse") {
      expect(getSceneNodeBounds(node)).toEqual({
        x: 118,
        y: 80,
        width: 4,
        height: 4,
      });
    }
  });

  it("rejects attached parts that omit local coordinates for provided anchors", () => {
    const hair = wayfinderComponentRegistry["wayfinder-hair"];
    const registry = {
      ...wayfinderComponentRegistry,
      "wayfinder-hair": {
        ...hair,
        attachment: {
          sourceAnchor: { x: 5, y: 7 },
          targetAnchor: "headCenter" as const,
        },
      },
    };

    expect(
      validateCharacterPartSelection(defaultWayfinderPartIds, registry),
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: "missing-local-anchor",
          partId: "wayfinder-hair",
          anchorId: "hairPin",
        }),
      ]),
    );
  });

  it("requires attached parts to declare the target anchor as a dependency", () => {
    const hair = wayfinderComponentRegistry["wayfinder-hair"];
    const registry = {
      ...wayfinderComponentRegistry,
      "wayfinder-hair": {
        ...hair,
        requiresAnchors: hair.requiresAnchors.filter(
          (anchorId) => anchorId !== "headCenter",
        ),
        anchorPositions: {
          hairPin: { x: 5, y: 7 },
        },
        attachment: {
          sourceAnchor: { x: 5, y: 7 },
          targetAnchor: "headCenter" as const,
        },
      },
    };

    expect(
      validateCharacterPartSelection(defaultWayfinderPartIds, registry),
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: "invalid-attachment",
          partId: "wayfinder-hair",
          anchorId: "headCenter",
        }),
      ]),
    );
  });

  it("reports explicitly incompatible registered parts", () => {
    const outfit = wayfinderComponentRegistry["wayfinder-outfit"];
    const registry = {
      ...wayfinderComponentRegistry,
      "wayfinder-outfit": {
        ...outfit,
        incompatibleWith: ["wayfinder-hair"],
      },
    };

    expect(validateCharacterPartSelection(defaultWayfinderPartIds, registry)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: "incompatible-part",
          partId: "wayfinder-outfit",
          relatedPartId: "wayfinder-hair",
        }),
      ]),
    );
  });

  it("reports duplicate selections instead of silently deduplicating them", () => {
    expect(
      validateCharacterPartSelection(["wayfinder-body", "wayfinder-body"]),
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: "duplicate-part",
          partId: "wayfinder-body",
        }),
      ]),
    );
  });

  it("composes byte-stable node data regardless of requested part order", () => {
    const standard = composeWayfinderCharacter();
    const reversed = composeWayfinderCharacter([...defaultWayfinderPartIds].reverse());

    expect(reversed).toEqual(standard);
  });

  it("detects dependency cycles", () => {
    const base = wayfinderComponentRegistry["wayfinder-body"];
    const registry = {
      "cycle-a": { ...base, id: "cycle-a", requiresParts: ["cycle-b"] },
      "cycle-b": { ...base, id: "cycle-b", requiresParts: ["cycle-a"] },
    };

    expect(validateCharacterPartSelection(["cycle-a", "cycle-b"], registry)).toEqual(
      expect.arrayContaining([expect.objectContaining({ code: "ordering-cycle" })]),
    );
  });

  it("throws a typed error rather than composing an invalid selection", () => {
    expect(() => composeWayfinderCharacter(["wayfinder-face"])).toThrow(
      CharacterCompositionError,
    );
  });

  it("builds a sorted renderer-neutral scene with the fixed anchor frame", () => {
    const scene = composeWayfinderCharacter();
    const ids = scene.nodes.map((node) => node.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(scene.nodes.map((node) => node.layer.order)).toEqual(
      [...scene.nodes.map((node) => node.layer.order)].sort((a, b) => a - b),
    );
    expect(wayfinderAnchors.satchelCenter).toEqual({ x: 164, y: 196 });
  });
});
