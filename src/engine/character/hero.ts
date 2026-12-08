import { chibiClassicStyle } from "../style/chibi-classic";
import type {
  CharacterScene,
  EllipseNode,
  PathCommand,
  PathNode,
  RoundedRectNode,
  ScenePaint,
  ShapeStyle,
} from "../scene/types";

const palette = chibiClassicStyle.palette.roles;
const solid = (color: string): ScenePaint => ({ kind: "solid", color });

function layer(id: string, order: number, label: string) {
  return { id, order, label };
}

function outline(width = chibiClassicStyle.outline.outerWidth) {
  return {
    paint: solid(palette.outline),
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

function ellipse(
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

function path(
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

function line(
  id: string,
  order: number,
  label: string,
  commands: readonly PathCommand[],
  color = palette.outline,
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
    ),

    ellipse("ear-left", 20, "Left ear", 69, 86, 11, 15, palette.skinBase, 3),
    ellipse("ear-right", 21, "Right ear", 171, 86, 11, 15, palette.skinBase, 3),
    ellipse("ear-left-inner", 22, "Left inner ear", 70, 88, 4, 7, palette.skinShadow, 0),
    ellipse("ear-right-inner", 23, "Right inner ear", 170, 88, 4, 7, palette.skinShadow, 0),

    path(
      "cape-silhouette",
      30,
      "Travel cloak",
      [
        { type: "moveTo", x: 83, y: 139 },
        { type: "cubicTo", x1: 67, y1: 143, x2: 55, y2: 157, x: 51, y: 180 },
        { type: "lineTo", x: 39, y: 218 },
        { type: "cubicTo", x1: 60, y1: 232, x2: 88, y2: 237, x: 120, y: 237 },
        { type: "cubicTo", x1: 152, y1: 237, x2: 180, y2: 232, x: 201, y: 218 },
        { type: "lineTo", x: 189, y: 180 },
        { type: "cubicTo", x1: 185, y1: 157, x2: 173, y2: 143, x: 157, y: 139 },
        { type: "cubicTo", x1: 137, y1: 151, x2: 103, y2: 151, x: 83, y: 139 },
        { type: "close" },
      ],
      palette.capeBase,
    ),

    path(
      "left-trouser",
      40,
      "Left trouser leg",
      [
        { type: "moveTo", x: 91, y: 193 },
        { type: "cubicTo", x1: 88, y1: 207, x2: 90, y2: 220, x: 96, y: 233 },
        { type: "lineTo", x: 114, y: 233 },
        { type: "lineTo", x: 120, y: 202 },
        { type: "close" },
      ],
      palette.clothSecondary,
      3,
    ),
    path(
      "right-trouser",
      41,
      "Right trouser leg",
      [
        { type: "moveTo", x: 120, y: 202 },
        { type: "lineTo", x: 126, y: 233 },
        { type: "lineTo", x: 144, y: 233 },
        { type: "cubicTo", x1: 150, y1: 220, x2: 152, y2: 207, x: 149, y: 193 },
        { type: "close" },
      ],
      palette.clothSecondary,
      3,
    ),
    path(
      "left-boot",
      42,
      "Left boot",
      [
        { type: "moveTo", x: 96, y: 226 },
        { type: "cubicTo", x1: 91, y1: 231, x2: 84, y2: 237, x: 82, y: 244 },
        { type: "cubicTo", x1: 91, y1: 251, x2: 108, y2: 251, x: 118, y: 244 },
        { type: "lineTo", x: 113, y: 230 },
        { type: "close" },
      ],
      palette.shoe,
      3.5,
    ),
    path(
      "right-boot",
      43,
      "Right boot",
      [
        { type: "moveTo", x: 127, y: 230 },
        { type: "lineTo", x: 122, y: 244 },
        { type: "cubicTo", x1: 132, y1: 251, x2: 149, y2: 251, x: 158, y: 244 },
        { type: "cubicTo", x1: 156, y1: 237, x2: 149, y2: 231, x: 144, y: 226 },
        { type: "close" },
      ],
      palette.shoe,
      3.5,
    ),
    line(
      "left-boot-sole",
      44,
      "Left boot sole",
      [
        { type: "moveTo", x: 84, y: 244 },
        { type: "quadraticTo", x1: 101, y1: 251, x: 117, y: 244 },
      ],
      palette.clothSecondary,
      2,
    ),
    line(
      "right-boot-sole",
      45,
      "Right boot sole",
      [
        { type: "moveTo", x: 123, y: 244 },
        { type: "quadraticTo", x1: 139, y1: 251, x: 156, y: 244 },
      ],
      palette.clothSecondary,
      2,
    ),

    path(
      "left-sleeve",
      50,
      "Left sleeve",
      [
        { type: "moveTo", x: 84, y: 145 },
        { type: "cubicTo", x1: 70, y1: 148, x2: 63, y2: 161, x: 59, y: 178 },
        { type: "lineTo", x: 55, y: 194 },
        { type: "quadraticTo", x1: 64, y1: 204, x: 75, y: 199 },
        { type: "lineTo", x: 88, y: 174 },
        { type: "close" },
      ],
      palette.clothPrimary,
      3.5,
    ),
    path(
      "right-sleeve",
      51,
      "Right sleeve",
      [
        { type: "moveTo", x: 156, y: 145 },
        { type: "cubicTo", x1: 170, y1: 148, x2: 177, y2: 161, x: 181, y: 178 },
        { type: "lineTo", x: 185, y: 194 },
        { type: "quadraticTo", x1: 176, y1: 204, x: 165, y: 199 },
        { type: "lineTo", x: 152, y: 174 },
        { type: "close" },
      ],
      palette.clothPrimary,
      3.5,
    ),

    path(
      "tunic",
      60,
      "Cream tunic",
      [
        { type: "moveTo", x: 91, y: 139 },
        { type: "cubicTo", x1: 101, y1: 132, x2: 110, y2: 130, x: 120, y: 132 },
        { type: "cubicTo", x1: 130, y1: 130, x2: 139, y2: 132, x: 149, y: 139 },
        { type: "lineTo", x: 164, y: 204 },
        { type: "cubicTo", x1: 145, y1: 218, x2: 95, y2: 218, x: 76, y: 204 },
        { type: "close" },
      ],
      palette.clothSecondary,
    ),
    path(
      "tunic-panel",
      61,
      "Tunic front panel",
      [
        { type: "moveTo", x: 105, y: 151 },
        { type: "quadraticTo", x1: 120, y1: 157, x: 135, y: 151 },
        { type: "lineTo", x: 142, y: 204 },
        { type: "quadraticTo", x1: 120, y1: 210, x: 98, y: 204 },
        { type: "close" },
      ],
      palette.clothSecondary,
      2,
    ),
    roundedRect("waist-belt", 62, "Waist belt", 82, 190, 76, 9, 4, palette.shoe, 2.5),
    roundedRect("belt-buckle", 63, "Belt buckle", 114, 188, 13, 13, 3, palette.accent, 2),
    line(
      "tunic-seam",
      64,
      "Tunic seam",
      [
        { type: "moveTo", x: 120, y: 163 },
        { type: "lineTo", x: 120, y: 184 },
      ],
      palette.clothShadow,
      1.5,
    ),

    ellipse("left-hand", 70, "Left hand", 64, 197, 8, 9, palette.skinBase, 2.5),
    ellipse("right-hand", 71, "Right hand", 176, 197, 8, 9, palette.skinBase, 2.5),

    roundedRect("neck", 80, "Neck", 108, 119, 24, 24, 8, palette.skinShadow, 2.5),
    path(
      "scarf",
      81,
      "Warm scarf",
      [
        { type: "moveTo", x: 91, y: 132 },
        { type: "cubicTo", x1: 101, y1: 120, x2: 110, y2: 121, x: 120, y: 129 },
        { type: "cubicTo", x1: 130, y1: 121, x2: 139, y2: 120, x: 149, y: 132 },
        { type: "lineTo", x: 141, y: 149 },
        { type: "cubicTo", x1: 128, y1: 143, x2: 112, y2: 143, x: 99, y: 149 },
        { type: "close" },
      ],
      palette.accent,
      3,
    ),
    path(
      "scarf-tail",
      82,
      "Scarf tail",
      [
        { type: "moveTo", x: 137, y: 143 },
        { type: "cubicTo", x1: 147, y1: 154, x2: 146, y2: 168, x: 141, y: 179 },
        { type: "lineTo", x: 129, y: 171 },
        { type: "lineTo", x: 130, y: 148 },
        { type: "close" },
      ],
      palette.accent,
      2.5,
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

    ellipse("left-eye-white", 100, "Left eye white", 101, 88, 11, 15, palette.eyeWhite, 2.5),
    ellipse("right-eye-white", 101, "Right eye white", 139, 88, 11, 15, palette.eyeWhite, 2.5),
    ellipse("left-iris", 102, "Left iris", 102, 91, 6, 9, palette.eyeIris, 1.5),
    ellipse("right-iris", 103, "Right iris", 140, 91, 6, 9, palette.eyeIris, 1.5),
    ellipse("left-pupil", 104, "Left pupil", 103, 92, 3.3, 6, palette.eyePupil, 0),
    ellipse("right-pupil", 105, "Right pupil", 141, 92, 3.3, 6, palette.eyePupil, 0),
    ellipse("left-eye-glint", 106, "Left eye highlight", 99, 85, 3, 3.5, palette.eyeHighlight, 0),
    ellipse("right-eye-glint", 107, "Right eye highlight", 137, 85, 3, 3.5, palette.eyeHighlight, 0),
    ellipse("left-eye-glint-small", 108, "Left eye secondary highlight", 106, 96, 1.4, 1.4, palette.eyeHighlight, 0),
    ellipse("right-eye-glint-small", 109, "Right eye secondary highlight", 144, 96, 1.4, 1.4, palette.eyeHighlight, 0),

    line(
      "left-brow",
      110,
      "Left eyebrow",
      [
        { type: "moveTo", x: 89, y: 68 },
        { type: "quadraticTo", x1: 100, y1: 61, x: 111, y: 68 },
      ],
      palette.hairBase,
      3,
    ),
    line(
      "right-brow",
      111,
      "Right eyebrow",
      [
        { type: "moveTo", x: 129, y: 68 },
        { type: "quadraticTo", x1: 140, y1: 61, x: 151, y: 68 },
      ],
      palette.hairBase,
      3,
    ),
    ellipse("nose", 112, "Nose", 120, 104, 2.3, 2, palette.skinShadow, 0),
    ellipse("left-blush", 113, "Left blush", 84, 108, 7, 3.5, palette.accent, 0, 0.35),
    ellipse("right-blush", 114, "Right blush", 156, 108, 7, 3.5, palette.accent, 0, 0.35),
    line(
      "smile",
      115,
      "Gentle smile",
      [
        { type: "moveTo", x: 111, y: 115 },
        { type: "quadraticTo", x1: 120, y1: 123, x: 129, y: 115 },
      ],
      palette.hairBase,
      2.4,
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

    ellipse("hair-pin", 130, "Hair pin", 157, 70, 5, 5, palette.clothSecondary, 1.5),
    line(
      "hair-pin-shine",
      131,
      "Hair pin shine",
      [
        { type: "moveTo", x: 155, y: 67 },
        { type: "lineTo", x: 159, y: 73 },
      ],
      palette.eyeWhite,
      1.2,
    ),

    roundedRect("satchel-strap", 140, "Satchel strap", 151, 153, 8, 43, 4, palette.shoe, 2),
    roundedRect("satchel", 141, "Small satchel", 151, 183, 27, 26, 6, palette.leatherBase, 2.5),
    roundedRect("satchel-flap", 142, "Satchel flap", 153, 183, 23, 11, 4, palette.clothSecondary, 1.5),
    ellipse("satchel-button", 143, "Satchel button", 164, 194, 2.3, 2.3, palette.accent, 0),
  ],
};

export function createWayfinderHero(): CharacterScene {
  return wayfinderHero;
}

export function countHeroParts(scene: CharacterScene = wayfinderHero): number {
  return scene.nodes.length;
}
