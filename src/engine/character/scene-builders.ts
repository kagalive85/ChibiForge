import { chibiClassicStyle } from "../style/chibi-classic";
import type {
  EllipseNode,
  PathCommand,
  PathNode,
  RoundedRectNode,
  ScenePaint,
  ShapeStyle,
} from "../scene/types";

export const wayfinderPalette = chibiClassicStyle.palette.roles;
const solid = (color: string): ScenePaint => ({ kind: "solid", color });

function layer(id: string, order: number, label: string) {
  return { id, order, label };
}

function outline(width = chibiClassicStyle.outline.outerWidth) {
  return {
    paint: solid(wayfinderPalette.outline),
    width,
    lineCap: chibiClassicStyle.outline.lineCap,
    lineJoin: chibiClassicStyle.outline.lineJoin,
  } as const;
}

function shapeStyle(
  fill: string,
  strokeWidth = chibiClassicStyle.outline.outerWidth,
): ShapeStyle {
  return { fill: solid(fill), stroke: outline(strokeWidth) };
}

export function ellipse(
  id: string,
  order: number,
  label: string,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fill: string,
  strokeWidth = chibiClassicStyle.outline.outerWidth,
  opacity?: number,
): EllipseNode {
  return {
    kind: "ellipse",
    id,
    layer: layer(id, order, label),
    center: { x: cx, y: cy },
    radiusX: rx,
    radiusY: ry,
    style: shapeStyle(fill, strokeWidth),
    ...(opacity === undefined ? {} : { opacity }),
  };
}

export function path(
  id: string,
  order: number,
  label: string,
  commands: readonly PathCommand[],
  fill: string,
  strokeWidth = chibiClassicStyle.outline.outerWidth,
): PathNode {
  return {
    kind: "path",
    id,
    layer: layer(id, order, label),
    commands,
    style: shapeStyle(fill, strokeWidth),
  };
}

export function line(
  id: string,
  order: number,
  label: string,
  commands: readonly PathCommand[],
  color = wayfinderPalette.outline,
  width = chibiClassicStyle.outline.innerWidth,
): PathNode {
  return {
    kind: "path",
    id,
    layer: layer(id, order, label),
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

export function roundedRect(
  id: string,
  order: number,
  label: string,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  fill: string,
  strokeWidth = chibiClassicStyle.outline.outerWidth,
): RoundedRectNode {
  return {
    kind: "rounded-rect",
    id,
    layer: layer(id, order, label),
    rect: { x, y, width, height },
    radius,
    style: shapeStyle(fill, strokeWidth),
  };
}
