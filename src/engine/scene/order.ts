import type { SceneNode } from "./types";

function compareNodes(a: SceneNode, b: SceneNode): number {
  if (a.layer.order !== b.layer.order) {
    return a.layer.order - b.layer.order;
  }

  if (a.id < b.id) {
    return -1;
  }

  if (a.id > b.id) {
    return 1;
  }

  return 0;
}

/**
 * Returns a new scene tree with sibling nodes sorted by semantic layer order.
 * Equal layer orders use node IDs as a deterministic tie-breaker.
 */
export function sortSceneNodes(nodes: readonly SceneNode[]): readonly SceneNode[] {
  return [...nodes]
    .sort(compareNodes)
    .map((node) =>
      node.kind === "group"
        ? { ...node, children: sortSceneNodes(node.children) }
        : node,
    );
}

/** Returns every node in deterministic depth-first paint order. */
export function walkSceneNodes(nodes: readonly SceneNode[]): readonly SceneNode[] {
  const result: SceneNode[] = [];

  for (const node of sortSceneNodes(nodes)) {
    result.push(node);

    if (node.kind === "group") {
      result.push(...walkSceneNodes(node.children));
    }
  }

  return result;
}
