import {
  boundsFromPoints,
  expandBounds,
  intersectBounds,
  transformBounds,
  unionBounds,
  type Bounds,
} from "../core/geometry";
import type {
  CharacterScene,
  GroupNode,
  PathCommand,
  PathNode,
  SceneNode,
  ShapeStyle,
} from "./types";

function pathControlBounds(commands: readonly PathCommand[]): Bounds | null {
  const points = [];

  for (const command of commands) {
    switch (command.type) {
      case "moveTo":
      case "lineTo":
        points.push({ x: command.x, y: command.y });
        break;
      case "cubicTo":
        points.push(
          { x: command.x1, y: command.y1 },
          { x: command.x2, y: command.y2 },
          { x: command.x, y: command.y },
        );
        break;
      case "quadraticTo":
        points.push(
          { x: command.x1, y: command.y1 },
          { x: command.x, y: command.y },
        );
        break;
      case "close":
        break;
    }
  }

  return boundsFromPoints(points);
}

/**
 * Path bounds include Bézier control points. This is a conservative bound,
 * intentionally avoiding curve solving in the first scene implementation.
 */
export function getPathBounds(path: PathNode): Bounds | null {
  const bounds = pathControlBounds(path.commands);
  return applyStroke(bounds, path.style);
}

function applyStroke(
  bounds: Bounds | null,
  style: ShapeStyle | undefined,
): Bounds | null {
  if (bounds === null || style?.stroke === undefined) {
    return bounds;
  }

  const width = style.stroke.width;

  if (!Number.isFinite(width) || width < 0) {
    throw new RangeError("Stroke width must be a finite non-negative number.");
  }

  return expandBounds(bounds, width / 2);
}

function getGroupBounds(group: GroupNode): Bounds | null {
  const children = group.children.map(getSceneNodeBounds);
  let bounds = unionBounds(...children);

  if (bounds !== null && group.clip !== undefined) {
    bounds = intersectBounds(bounds, group.clip);
  }

  return bounds;
}

export function getSceneNodeBounds(node: SceneNode): Bounds | null {
  let bounds: Bounds | null;

  switch (node.kind) {
    case "group":
      bounds = getGroupBounds(node);
      break;
    case "path":
      bounds = getPathBounds(node);
      break;
    case "ellipse": {
      if (
        !Number.isFinite(node.radiusX) ||
        !Number.isFinite(node.radiusY) ||
        node.radiusX < 0 ||
        node.radiusY < 0
      ) {
        throw new RangeError("Ellipse radii must be finite and non-negative.");
      }

      bounds = {
        x: node.center.x - node.radiusX,
        y: node.center.y - node.radiusY,
        width: node.radiusX * 2,
        height: node.radiusY * 2,
      };
      bounds = applyStroke(bounds, node.style);
      break;
    }
    case "rounded-rect": {
      if (
        !Number.isFinite(node.radius) ||
        node.radius < 0 ||
        node.radius > Math.min(node.rect.width, node.rect.height) / 2
      ) {
        throw new RangeError("Rounded rectangle radius is outside its valid range.");
      }

      bounds = applyStroke(node.rect, node.style);
      break;
    }
  }

  return bounds !== null && node.transform !== undefined
    ? transformBounds(bounds, node.transform)
    : bounds;
}

export function getSceneBounds(scene: CharacterScene): Bounds | null {
  return unionBounds(...scene.nodes.map(getSceneNodeBounds));
}
