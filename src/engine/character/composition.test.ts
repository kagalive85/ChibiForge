import { describe, expect, it } from "vitest";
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
