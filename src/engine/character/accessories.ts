import { wayfinderAnchors } from "./anchors";
import { chibiClassicStyle } from "../style/chibi-classic";
import type {
  EllipseNode,
  RoundedRectNode,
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

function roundedRect(
  id: string,
  order: number,
  label: string,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  fill: string,
  strokeWidth: number,
): RoundedRectNode {
  return {
    kind: "rounded-rect",
    id,
    layer: { id, order, label },
    rect: { x, y, width, height },
    radius,
    style: shapeStyle(fill, strokeWidth),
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

/** The Wayfinder's fixed side satchel, positioned from its semantic anchor. */
export function createWayfinderAccessories(): readonly SceneNode[] {
  const center = wayfinderAnchors.satchelCenter;

  return [
    roundedRect(
      "satchel-strap",
      140,
      "Satchel strap",
      center.x - 13,
      center.y - 43,
      8,
      43,
      4,
      palette.shoe,
      2,
    ),
    roundedRect(
      "satchel",
      141,
      "Small satchel",
      center.x - 13,
      center.y - 13,
      27,
      26,
      6,
      palette.leatherBase,
      2.5,
    ),
    roundedRect(
      "satchel-flap",
      142,
      "Satchel flap",
      center.x - 11,
      center.y - 13,
      23,
      11,
      4,
      palette.clothSecondary,
      1.5,
    ),
    ellipse(
      "satchel-button",
      143,
      "Satchel button",
      center.x,
      center.y - 2,
      2.3,
      2.3,
      palette.accent,
      0,
    ),
  ];
}
