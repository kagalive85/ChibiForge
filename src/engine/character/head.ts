import { wayfinderAnchors } from "./anchors";
import { chibiClassicStyle } from "../style/chibi-classic";
import type {
  EllipseNode,
  PathCommand,
  PathNode,
  SceneNode,
  ScenePaint,
  ShapeStyle,
} from "../scene/types";

const palette = chibiClassicStyle.palette.roles;
const solid = (color: string): ScenePaint => ({ kind: "solid", color });

function outline(width: number) {
  return {
    paint: solid(palette.outline),
    width,
    lineCap: chibiClassicStyle.outline.lineCap,
    lineJoin: chibiClassicStyle.outline.lineJoin,
  } as const;
}

function shapeStyle(fill: string, strokeWidth: number): ShapeStyle {
  return { fill: solid(fill), stroke: outline(strokeWidth) };
}

function ellipse(
  id: string,
  order: number,
  label: string,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fill: string,
  strokeWidth: number,
): EllipseNode {
  return {
    kind: "ellipse",
    id,
    layer: { id, order, label },
    center: { x: cx, y: cy },
    radiusX: rx,
    radiusY: ry,
    style: shapeStyle(fill, strokeWidth),
  };
}

function path(
  id: string,
  order: number,
  label: string,
  commands: readonly PathCommand[],
  fill: string,
  strokeWidth: number,
): PathNode {
  return {
    kind: "path",
    id,
    layer: { id, order, label },
    commands,
    style: shapeStyle(fill, strokeWidth),
  };
}

/** Fixed head silhouette and ears for the approved Wayfinder reference. */
export function createWayfinderHead(): readonly SceneNode[] {
  const leftEar = wayfinderAnchors.earLeft;
  const rightEar = wayfinderAnchors.earRight;

  return [
    ellipse(
      "ear-left",
      20,
      "Left ear",
      leftEar.x,
      leftEar.y,
      11,
      15,
      palette.skinBase,
      3,
    ),
    ellipse(
      "ear-right",
      21,
      "Right ear",
      rightEar.x,
      rightEar.y,
      11,
      15,
      palette.skinBase,
      3,
    ),
    ellipse(
      "ear-left-inner",
      22,
      "Left inner ear",
      leftEar.x + 1,
      leftEar.y + 2,
      4,
      7,
      palette.skinShadow,
      0,
    ),
    ellipse(
      "ear-right-inner",
      23,
      "Right inner ear",
      rightEar.x - 1,
      rightEar.y + 2,
      4,
      7,
      palette.skinShadow,
      0,
    ),
    path(
      "head",
      90,
      "Face",
      [
        { type: "moveTo", x: 72, y: 79 },
        { type: "cubicTo", x1: 72, y1: 48, x2: 91, y2: 28, x: 120, y: 28 },
        { type: "cubicTo", x1: 149, y1: 28, x2: 168, y2: 48, x: 168, y: 79 },
        { type: "cubicTo", x1: 168, y1: 115, x2: 148, y2: 137, x: 120, y: 137 },
        { type: "cubicTo", x1: 92, y1: 137, x2: 72, y2: 115, x: 72, y: 79 },
        { type: "close" },
      ],
      palette.skinBase,
      4,
    ),
    path(
      "face-shade",
      91,
      "Face lower shading",
      [
        { type: "moveTo", x: 82, y: 108 },
        { type: "cubicTo", x1: 95, y1: 128, x2: 145, y2: 128, x: 158, y: 108 },
        { type: "cubicTo", x1: 151, y1: 129, x2: 137, y2: 137, x: 120, y: 137 },
        { type: "cubicTo", x1: 103, y1: 137, x2: 89, y2: 129, x: 82, y: 108 },
        { type: "close" },
      ],
      palette.skinShadow,
      0,
    ),
  ];
}
