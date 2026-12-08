import { createWayfinderAccessories } from "./accessories";
import { createWayfinderBody } from "./body";
import { createWayfinderOutfit } from "./outfit";
import { createWayfinderHead } from "./head";
import { createWayfinderHair } from "./hair";
import { createWayfinderFace } from "./face";
import { wayfinderPalette as palette, ellipse } from "./scene-builders";
import type {
  CharacterScene,
  EllipseNode,
  PathCommand,
  PathNode,
  RoundedRectNode,
  ScenePaint,
  ShapeStyle,
} from "../scene/types";

/**
 * The first hand-authored ChibiForge character: a friendly little wayfinder
 * with a blue travel cloak, warm scarf, oversized eyes, and a tiny satchel.
 * All geometry is authored in logical scene units and contains no browser APIs.
 */
export const wayfinderHero: CharacterScene = {
  schemaVersion: 1,
  styleId: chibiClassicStyle.id,
  styleVersion: chibiClassicStyle.version,
  nodes: [
    ellipse(
      "ground-shadow",
      0,
      "Ground shadow",
      120,
      244,
      43,
      8,
      palette.hairBase,
      0,
      0.16,
    ),

    ...createWayfinderHead(),\n\n    ...createWayfinderOutfit(),\n\n    ...createWayfinderBody(),

    ...createWayfinderFace("happy"),

    ...createWayfinderHair(),

    ...createWayfinderAccessories(),
  ],
};

export function createWayfinderHero(): CharacterScene {
  return wayfinderHero;
}

export function countHeroParts(scene: CharacterScene = wayfinderHero): number {
  return scene.nodes.length;
}
