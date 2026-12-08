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

function line(
  id: string,
  order: number,
  label: string,
  commands: readonly PathCommand[],
  color: string,
  width: number,
): PathNode {
  return {
    kind: "path",
    id,
    layer: { id, order, label },
    commands,
    style: {
      stroke: {
        paint: solid(color),
        width,
        lineCap: "round",
        lineJoin: "round",
      },
    },
  };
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

/**
 * The Wayfinder's fixed hairstyle extracted as a reusable scene layer.
 * The silhouette remains deliberately asymmetric; it must not be mirrored
 * automatically when attached to another head.
 */
export function createWayfinderHair(): readonly SceneNode[] {
  const pin = wayfinderAnchors.hairPin;

  return [
    path(
      "hair-back",
      10,
      "Back hair",
      [
        { type: "moveTo", x: 71, y: 91 },
        { type: "cubicTo", x1: 54, y1: 77, x2: 55, y2: 43, x: 78, y: 27 },
        { type: "cubicTo", x1: 96, y1: 8, x2: 130, y2: 10, x: 147, y: 22 },
        { type: "cubicTo", x1: 176, y1: 24, x2: 193, y2: 52, x: 180, y: 82 },
        { type: "cubicTo", x1: 176, y1: 98, x2: 164, y2: 108, x: 151, y: 112 },
        { type: "lineTo", x: 83, y: 112 },
        { type: "cubicTo", x1: 75, y1: 106, x2: 70, y2: 99, x: 71, y: 91 },
        { type: "close" },
      ],
      palette.hairBase,
      chibiClassicStyle.outline.outerWidth,
    ),
    path(
      "front-hair",
      120,
      "Front hair",
      [
        { type: "moveTo", x: 72, y: 78 },
        { type: "cubicTo", x1: 68, y1: 47, x2: 88, y2: 20, x: 115, y: 21 },
        { type: "cubicTo", x1: 143, y1: 12, x2: 169, y2: 31, x: 171, y: 58 },
        { type: "cubicTo", x1: 159, y1: 55, x2: 151, y2: 48, x: 146, y: 39 },
        { type: "cubicTo", x1: 139, y1: 59, x2: 122, y2: 68, x: 105, y: 69 },
        { type: "cubicTo", x1: 92, y1: 70, x2: 81, y2: 65, x: 75, y: 57 },
        { type: "cubicTo", x1: 77, y1: 67, x2: 76, y2: 73, x: 72, y: 78 },
        { type: "close" },
      ],
      palette.hairBase,
      4,
    ),
    path(
      "hair-fringe",
      121,
      "Hair fringe",
      [
        { type: "moveTo", x: 76, y: 58 },
        { type: "cubicTo", x1: 87, y1: 68, x2: 100, y2: 69, x: 112, y: 63 },
        { type: "cubicTo", x1: 126, y1: 57, x2: 136, y2: 47, x: 143, y: 36 },
        { type: "cubicTo", x1: 148, y1: 52, x2: 158, y2: 60, x: 169, y: 63 },
        { type: "cubicTo", x1: 167, y1: 78, x2: 158, y2: 88, x: 147, y: 94 },
        { type: "cubicTo", x1: 140, y1: 79, x2: 134, y2: 72, x: 126, y: 67 },
        { type: "cubicTo", x1: 115, y1: 79, x2: 98, y2: 85, x: 83, y: 80 },
        { type: "cubicTo", x1: 80, y1: 73, x2: 77, y2: 66, x: 76, y: 58 },
        { type: "close" },
      ],
      palette.hairBase,
      3.5,
    ),
    line(
      "hair-highlight-left",
      122,
      "Left hair highlight",
      [
        { type: "moveTo", x: 84, y: 42 },
        { type: "cubicTo", x1: 96, y1: 27, x2: 111, y2: 25, x: 121, y: 28 },
      ],
      palette.hairHighlight,
      2.2,
    ),
    line(
      "hair-highlight-right",
      123,
      "Right hair highlight",
      [
        { type: "moveTo", x: 151, y: 31 },
        { type: "quadraticTo", x1: 166, y1: 41, x: 166, y: 54 },
      ],
      palette.hairHighlight,
      2,
    ),
    ellipse(
      "hair-pin",
      130,
      "Hair pin",
      pin.x,
      pin.y,
      5,
      5,
      palette.clothSecondary,
      1.5,
    ),
    line(
      "hair-pin-shine",
      131,
      "Hair pin shine",
      [
        { type: "moveTo", x: pin.x - 2, y: pin.y - 3 },
        { type: "lineTo", x: pin.x + 2, y: pin.y + 3 },
      ],
      palette.eyeWhite,
      1.2,
    ),
  ];
}
