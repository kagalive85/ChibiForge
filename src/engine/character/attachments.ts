import {
  multiplyTransforms,
  translation,
  type Point,
} from "../core/geometry";
import type { SceneNode } from "../scene/types";

/**
 * Translates part-local scene nodes so the supplied source anchor lands on the
 * requested target anchor. Existing node transforms are preserved and composed.
 *
 * The source geometry is not mutated. For a group node, the transform is
 * applied at the group root so all descendants inherit the same translation.
 */
export function attachSceneNodesAtAnchor(
  nodes: readonly SceneNode[],
  sourceAnchor: Point,
  targetAnchor: Point,
): readonly SceneNode[] {
  const offset = translation(
    targetAnchor.x - sourceAnchor.x,
    targetAnchor.y - sourceAnchor.y,
  );

  return nodes.map((node) => ({
    ...node,
    transform:
      node.transform === undefined
        ? offset
        : multiplyTransforms(offset, node.transform),
  }));
}
