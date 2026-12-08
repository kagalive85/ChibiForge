import { composeWayfinderCharacter } from "./composition";
import type { CharacterScene } from "../scene/types";

/**
 * The approved Wayfinder fixture, assembled from validated registered parts.
 * Its component descriptors preserve the original node identities and layers.
 */
export const wayfinderHero: CharacterScene = composeWayfinderCharacter();

export function createWayfinderHero(): CharacterScene {
  return wayfinderHero;
}

export function countHeroParts(scene: CharacterScene = wayfinderHero): number {
  return scene.nodes.length;
}
