import { chibiClassicStyle } from "../style/chibi-classic";
import type {
  EllipseNode,
  PathCommand,
  PathNode,
  SceneNode,
  ScenePaint,
  ShapeStyle,
} from "../scene/types";

export type FaceExpression =
  | "neutral"
  | "happy"
  | "delighted"
  | "sad"
  | "angry"
  | "surprised"
  | "sleepy";

type MouthStyle = "soft-smile" | "neutral" | "frown" | "grimace" | "open-round" | "open-wide";

interface ExpressionProfile {
  readonly eyeScaleX: number;
  readonly eyeScaleY: number;
  readonly irisOffsetY: number;
  readonly brow: "soft" | "raised-inner" | "angled-in";
  readonly mouth: MouthStyle;
  readonly blushOpacity: number;
}

const expressionProfiles: Readonly<
  Record<FaceExpression, ExpressionProfile>
> = {
  neutral: {
    eyeScaleX: 1,
    eyeScaleY: 1,
    irisOffsetY: 3,
    brow: "soft",
    mouth: "neutral",
    blushOpacity: 0.18,
  },
  happy: {
    eyeScaleX: 1,
    eyeScaleY: 1,
    irisOffsetY: 3,
    brow: "soft",
    mouth: "soft-smile",
    blushOpacity: 0.35,
  },
  delighted: {
    eyeScaleX: 1.08,
    eyeScaleY: 1.1,
    irisOffsetY: 3,
    brow: "raised-inner",
    mouth: "open-wide",
    blushOpacity: 0.5,
  },
  sad: {
    eyeScaleX: 0.95,
    eyeScaleY: 0.92,
    irisOffsetY: 5,
    brow: "raised-inner",
    mouth: "frown",
    blushOpacity: 0.12,
  },
  angry: {
    eyeScaleX: 0.92,
    eyeScaleY: 0.76,
    irisOffsetY: 1,
    brow: "angled-in",
    mouth: "grimace",
    blushOpacity: 0.08,
  },
  surprised: {
    eyeScaleX: 1.08,
    eyeScaleY: 1.22,
    irisOffsetY: 3,
    brow: "raised-inner",
    mouth: "open-round",
    blushOpacity: 0.24,
  },
  sleepy: {
    eyeScaleX: 1,
    eyeScaleY: 0.58,
    irisOffsetY: 2,
    brow: "soft",
    mouth: "neutral",
    blushOpacity: 0.2,
  },
};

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
  const style: ShapeStyle = {
    fill: solid(fill),
    stroke: outline(strokeWidth),
  };
  return {
    kind: "ellipse",
    id,
    layer: { id, order, label },
    center: { x: cx, y: cy },
    radiusX: rx,
    radiusY: ry,
    style,
    ...(opacity === undefined ? {} : { opacity }),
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

function browCommands(
  side: "left" | "right",
  style: ExpressionProfile["brow"],
): readonly PathCommand[] {
  if (side === "left") {
    if (style === "raised-inner") {
      return [
        { type: "moveTo", x: 89, y: 70 },
        { type: "quadraticTo", x1: 100, y1: 55, x: 111, y: 67 },
      ];
    }
    if (style === "angled-in") {
      return [
        { type: "moveTo", x: 89, y: 65 },
        { type: "lineTo", x: 111, y: 72 },
      ];
    }
    return [
      { type: "moveTo", x: 89, y: 68 },
      { type: "quadraticTo", x1: 100, y1: 61, x: 111, y: 68 },
    ];
  }

  if (style === "raised-inner") {
    return [
      { type: "moveTo", x: 129, y: 67 },
      { type: "quadraticTo", x1: 140, y1: 55, x: 151, y: 70 },
    ];
  }
  if (style === "angled-in") {
    return [
      { type: "moveTo", x: 129, y: 72 },
      { type: "lineTo", x: 151, y: 65 },
    ];
  }
  return [
    { type: "moveTo", x: 129, y: 68 },
    { type: "quadraticTo", x1: 140, y1: 61, x: 151, y: 68 },
  ];
}

function mouthNode(style: MouthStyle): SceneNode {
  if (style === "open-round") {
    return ellipse(
      "smile",
      115,
      "Surprised open mouth",
      120,
      117,
      5.5,
      7,
      palette.hairBase,
      1.8,
    );
  }

  if (style === "open-wide") {
    return ellipse(
      "smile",
      115,
      "Delighted open smile",
      120,
      117,
      8.5,
      5.2,
      palette.hairBase,
      1.8,
    );
  }

  if (style === "grimace") {
    return line(
      "smile",
      115,
      "Angry grimace",
      [
        { type: "moveTo", x: 111, y: 121 },
        { type: "lineTo", x: 120, y: 115 },
        { type: "lineTo", x: 129, y: 121 },
      ],
      palette.hairBase,
      2.6,
    );
  }

  const commands: readonly PathCommand[] =
    style === "frown"
      ? [
          { type: "moveTo", x: 111, y: 121 },
          { type: "quadraticTo", x1: 120, y1: 112, x: 129, y: 121 },
        ]
      : style === "neutral"
        ? [
            { type: "moveTo", x: 112, y: 118 },
            { type: "quadraticTo", x1: 120, y1: 119, x: 128, y: 118 },
          ]
        : [
            { type: "moveTo", x: 111, y: 115 },
            { type: "quadraticTo", x1: 120, y1: 123, x: 129, y: 115 },
          ];

  return line(
    "smile",
    115,
    style === "frown"
      ? "Frowning mouth"
      : style === "neutral"
        ? "Neutral mouth"
        : "Gentle smile",
    commands,
    palette.hairBase,
    2.4,
  );
}

/**
 * Builds only the changeable facial feature layer. Head silhouette, ears,
 * hair, skin shading and the character's identity remain outside this module.
 */
export function createWayfinderFace(
  expression: FaceExpression = "happy",
): readonly SceneNode[] {
  const profile = expressionProfiles[expression];
  const nodes: SceneNode[] = [];

  for (const side of ["left", "right"] as const) {
    const centerX = side === "left" ? 101 : 139;
    const irisX = side === "left" ? 102 : 140;
    const pupilX = side === "left" ? 103 : 141;
    const glintX = side === "left" ? 99 : 137;
    const smallGlintX = side === "left" ? 106 : 144;
    const eyeOrder = side === "left" ? 100 : 101;
    const irisOrder = side === "left" ? 102 : 103;
    const pupilOrder = side === "left" ? 104 : 105;
    const glintOrder = side === "left" ? 106 : 107;
    const smallGlintOrder = side === "left" ? 108 : 109;
    const suffix = side === "left" ? "Left" : "Right";
    const browOrder = expression === "happy" ? 110 : 124;

    nodes.push(
      ellipse(
        `${side}-eye-white`,
        eyeOrder,
        `${suffix} eye white`,
        centerX,
        88,
        11 * profile.eyeScaleX,
        15 * profile.eyeScaleY,
        palette.eyeWhite,
        2.5,
      ),
      ellipse(
        `${side}-iris`,
        irisOrder,
        `${suffix} iris`,
        irisX,
        88 + profile.irisOffsetY,
        6,
        9 * profile.eyeScaleY,
        palette.eyeIris,
        1.5,
      ),
      ellipse(
        `${side}-pupil`,
        pupilOrder,
        `${suffix} pupil`,
        pupilX,
        89 + profile.irisOffsetY,
        3.3,
        6 * profile.eyeScaleY,
        palette.eyePupil,
        0,
      ),
      ellipse(
        `${side}-eye-glint`,
        glintOrder,
        `${suffix} eye highlight`,
        glintX,
        85,
        3,
        3.5,
        palette.eyeHighlight,
        0,
      ),
      ellipse(
        `${side}-eye-glint-small`,
        smallGlintOrder,
        `${suffix} eye secondary highlight`,
        smallGlintX,
        96,
        1.4,
        1.4,
        palette.eyeHighlight,
        0,
      ),
    );
  }

  nodes.push(
    line(
      "left-brow",
      browOrder,
      "Left eyebrow",
      browCommands("left", profile.brow),
      palette.hairBase,
      3,
    ),
    line(
      "right-brow",
      browOrder + 1,
      "Right eyebrow",
      browCommands("right", profile.brow),
      palette.hairBase,
      3,
    ),
    ellipse(
      "nose",
      112,
      "Nose",
      120,
      104,
      2.3,
      2,
      palette.skinShadow,
      0,
    ),
    ellipse(
      "left-blush",
      113,
      "Left blush",
      84,
      108,
      7,
      3.5,
      palette.accent,
      0,
      profile.blushOpacity,
    ),
    ellipse(
      "right-blush",
      114,
      "Right blush",
      156,
      108,
      7,
      3.5,
      palette.accent,
      0,
      profile.blushOpacity,
    ),
    mouthNode(profile.mouth),
  );

  return nodes;
}

export function getExpressionProfile(
  expression: FaceExpression,
): Readonly<ExpressionProfile> {
  return expressionProfiles[expression];
}
