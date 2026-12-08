import { createWayfinderAccessories } from "./accessories";
import { wayfinderAnchors, type WayfinderAnchorId } from "./anchors";
import { createWayfinderBody } from "./body";
import { createWayfinderFace } from "./face";
import { createWayfinderHair } from "./hair";
import { createWayfinderHead } from "./head";
import { createWayfinderOutfit } from "./outfit";
import { sortSceneNodes } from "../scene/order";
import type { CharacterScene, SceneNode } from "../scene/types";
import { chibiClassicStyle } from "../style/chibi-classic";

export type CharacterPartSlot =
  "body" | "head" | "face" | "hair" | "outfit" | "accessory";

export type MirrorPolicy = "forbidden" | "opt-in";

export interface CharacterPartDefinition {
  readonly id: string;
  readonly slot: CharacterPartSlot;
  readonly requiresParts: readonly string[];
  readonly incompatibleWith?: readonly string[];
  readonly requiresAnchors: readonly WayfinderAnchorId[];
  readonly providesAnchors: readonly WayfinderAnchorId[];
  readonly mirrorPolicy: MirrorPolicy;
  readonly build: () => readonly SceneNode[];
}

export type CharacterPartRegistry = Readonly<Record<string, CharacterPartDefinition>>;

export type CharacterCompositionIssueCode =
  | "unknown-part"
  | "duplicate-part"
  | "duplicate-slot"
  | "missing-part"
  | "incompatible-part"
  | "missing-anchor"
  | "duplicate-anchor-provider"
  | "ordering-cycle";

export interface CharacterCompositionIssue {
  readonly code: CharacterCompositionIssueCode;
  readonly partId: string;
  readonly relatedPartId?: string;
  readonly anchorId?: WayfinderAnchorId;
  readonly message: string;
}

export class CharacterCompositionError extends Error {
  readonly issues: readonly CharacterCompositionIssue[];

  constructor(issues: readonly CharacterCompositionIssue[]) {
    super(issues.map((issue) => issue.message).join(" "));
    this.name = "CharacterCompositionError";
    this.issues = issues;
  }
}

export const defaultWayfinderPartIds = [
  "wayfinder-body",
  "wayfinder-head",
  "wayfinder-face",
  "wayfinder-hair",
  "wayfinder-outfit",
  "wayfinder-satchel",
] as const;

export type WayfinderPartId = (typeof defaultWayfinderPartIds)[number];

/**
 * The initial registry describes only the approved Wayfinder parts. It is a
 * compatibility contract, not a catalogue of alternate procedural choices.
 */
export const wayfinderComponentRegistry: CharacterPartRegistry = {
  "wayfinder-body": {
    id: "wayfinder-body",
    slot: "body",
    requiresParts: [],
    requiresAnchors: [],
    providesAnchors: [
      "neckCenter",
      "shoulderLeft",
      "shoulderRight",
      "handLeft",
      "handRight",
      "waistCenter",
      "hipCenter",
      "footLeft",
      "footRight",
      "satchelCenter",
    ],
    mirrorPolicy: "opt-in",
    build: createWayfinderBody,
  },
  "wayfinder-head": {
    id: "wayfinder-head",
    slot: "head",
    requiresParts: ["wayfinder-body"],
    requiresAnchors: ["neckCenter"],
    providesAnchors: ["headCenter", "crown", "earLeft", "earRight"],
    mirrorPolicy: "opt-in",
    build: createWayfinderHead,
  },
  "wayfinder-face": {
    id: "wayfinder-face",
    slot: "face",
    requiresParts: ["wayfinder-head"],
    requiresAnchors: ["headCenter"],
    providesAnchors: ["eyeLeft", "eyeRight"],
    mirrorPolicy: "opt-in",
    build: () => createWayfinderFace("happy"),
  },
  "wayfinder-hair": {
    id: "wayfinder-hair",
    slot: "hair",
    requiresParts: ["wayfinder-head"],
    requiresAnchors: ["headCenter", "crown", "earLeft", "earRight"],
    providesAnchors: ["hairPin"],
    mirrorPolicy: "forbidden",
    build: createWayfinderHair,
  },
  "wayfinder-outfit": {
    id: "wayfinder-outfit",
    slot: "outfit",
    requiresParts: ["wayfinder-body"],
    requiresAnchors: [
      "neckCenter",
      "shoulderLeft",
      "shoulderRight",
      "waistCenter",
      "hipCenter",
      "footLeft",
      "footRight",
    ],
    providesAnchors: [],
    mirrorPolicy: "forbidden",
    build: createWayfinderOutfit,
  },
  "wayfinder-satchel": {
    id: "wayfinder-satchel",
    slot: "accessory",
    requiresParts: ["wayfinder-body"],
    requiresAnchors: ["satchelCenter"],
    providesAnchors: [],
    mirrorPolicy: "forbidden",
    build: createWayfinderAccessories,
  },
};

interface PartOrderResolution {
  readonly orderedIds: readonly string[];
  readonly cycleIds: readonly string[];
}

function resolvePartOrder(
  selectedIds: readonly string[],
  registry: CharacterPartRegistry,
): PartOrderResolution {
  const selected = new Set(selectedIds);
  const validIds = [...new Set(selectedIds)].filter((id) => registry[id]);
  const incoming = new Map(validIds.map((id) => [id, 0]));
  const outgoing = new Map(validIds.map((id) => [id, [] as string[]]));

  for (const id of validIds) {
    const definition = registry[id];
    for (const dependency of definition.requiresParts) {
      if (!selected.has(dependency) || !registry[dependency]) {
        continue;
      }
      outgoing.get(dependency)?.push(id);
      incoming.set(id, (incoming.get(id) ?? 0) + 1);
    }
  }

  const ready = validIds
    .filter((id) => incoming.get(id) === 0)
    .sort((a, b) => a.localeCompare(b));
  const orderedIds: string[] = [];

  while (ready.length > 0) {
    const current = ready.shift();
    if (!current) {
      continue;
    }
    orderedIds.push(current);

    for (const dependent of outgoing.get(current) ?? []) {
      const nextIncoming = (incoming.get(dependent) ?? 0) - 1;
      incoming.set(dependent, nextIncoming);
      if (nextIncoming === 0) {
        ready.push(dependent);
        ready.sort((a, b) => a.localeCompare(b));
      }
    }
  }

  const cycleIds = validIds
    .filter((id) => !orderedIds.includes(id))
    .sort((a, b) => a.localeCompare(b));

  return { orderedIds, cycleIds };
}

/**
 * Validates slot uniqueness, part dependencies, anchor providers, explicit
 * incompatibilities, and dependency cycles before any geometry is assembled.
 */
export function validateCharacterPartSelection(
  selectedIds: readonly string[],
  registry: CharacterPartRegistry = wayfinderComponentRegistry,
): readonly CharacterCompositionIssue[] {
  const issues: CharacterCompositionIssue[] = [];
  const selected = new Set<string>();
  const definitions: CharacterPartDefinition[] = [];
  const slotOwners = new Map<CharacterPartSlot, string>();

  for (const id of selectedIds) {
    if (selected.has(id)) {
      issues.push({
        code: "duplicate-part",
        partId: id,
        message: `Part "${id}" was selected more than once.`,
      });
      continue;
    }
    selected.add(id);

    const definition = registry[id];
    if (!definition) {
      issues.push({
        code: "unknown-part",
        partId: id,
        message: `Part "${id}" is not registered.`,
      });
      continue;
    }

    definitions.push(definition);
    const slotOwner = slotOwners.get(definition.slot);
    if (slotOwner) {
      issues.push({
        code: "duplicate-slot",
        partId: id,
        relatedPartId: slotOwner,
        message: `Parts "${slotOwner}" and "${id}" both occupy the "${definition.slot}" slot.`,
      });
    } else {
      slotOwners.set(definition.slot, id);
    }
  }

  const anchorOwners = new Map<WayfinderAnchorId, string>();
  for (const definition of definitions) {
    for (const anchorId of definition.providesAnchors) {
      const currentOwner = anchorOwners.get(anchorId);
      if (currentOwner) {
        issues.push({
          code: "duplicate-anchor-provider",
          partId: definition.id,
          relatedPartId: currentOwner,
          anchorId,
          message: `Anchor "${anchorId}" is provided by both "${currentOwner}" and "${definition.id}".`,
        });
      } else {
        anchorOwners.set(anchorId, definition.id);
      }
    }
  }

  for (const definition of definitions) {
    for (const requiredPart of definition.requiresParts) {
      if (!selected.has(requiredPart)) {
        issues.push({
          code: "missing-part",
          partId: definition.id,
          relatedPartId: requiredPart,
          message: `Part "${definition.id}" requires "${requiredPart}".`,
        });
      }
    }

    for (const incompatiblePart of definition.incompatibleWith ?? []) {
      if (selected.has(incompatiblePart)) {
        issues.push({
          code: "incompatible-part",
          partId: definition.id,
          relatedPartId: incompatiblePart,
          message: `Parts "${definition.id}" and "${incompatiblePart}" cannot be used together.`,
        });
      }
    }

    for (const anchorId of definition.requiresAnchors) {
      if (!anchorOwners.has(anchorId)) {
        issues.push({
          code: "missing-anchor",
          partId: definition.id,
          anchorId,
          message: `Part "${definition.id}" requires anchor "${anchorId}", but no selected part provides it.`,
        });
      } else if (!(anchorId in wayfinderAnchors)) {
        issues.push({
          code: "missing-anchor",
          partId: definition.id,
          anchorId,
          message: `Anchor "${anchorId}" is not defined in the Wayfinder anchor registry.`,
        });
      }
    }
  }

  const resolution = resolvePartOrder(selectedIds, registry);
  if (resolution.cycleIds.length > 0) {
    issues.push({
      code: "ordering-cycle",
      partId: resolution.cycleIds[0],
      relatedPartId: resolution.cycleIds[1],
      message: `Part dependencies contain an ordering cycle: ${resolution.cycleIds.join(", ")}.`,
    });
  }

  return issues;
}

/** Returns a stable dependency order or throws an actionable typed error. */
export function resolveCharacterPartOrder(
  selectedIds: readonly string[],
  registry: CharacterPartRegistry = wayfinderComponentRegistry,
): readonly CharacterPartDefinition[] {
  const issues = validateCharacterPartSelection(selectedIds, registry);
  if (issues.length > 0) {
    throw new CharacterCompositionError(issues);
  }

  const resolution = resolvePartOrder(selectedIds, registry);
  return resolution.orderedIds.map((id) => registry[id]);
}

/** Builds a renderer-neutral scene from a validated set of registered parts. */
export function composeWayfinderCharacter(
  selectedIds: readonly string[] = defaultWayfinderPartIds,
  registry: CharacterPartRegistry = wayfinderComponentRegistry,
): CharacterScene {
  const orderedParts = resolveCharacterPartOrder(selectedIds, registry);
  const nodes = orderedParts.flatMap((part) => [...part.build()]);

  return {
    schemaVersion: 1,
    styleId: chibiClassicStyle.id,
    styleVersion: chibiClassicStyle.version,
    nodes: sortSceneNodes(nodes),
  };
}
