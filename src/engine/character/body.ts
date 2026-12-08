import {
  ellipse,
  path,
  roundedRect,
  wayfinderPalette as palette,
} from "./scene-builders";
import type { SceneNode } from "../scene/types";

/** Fixed Wayfinder body and limb geometry, preserving the approved layer IDs. */
export function createWayfinderBody(): readonly SceneNode[] {
  return [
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
    ellipse(
      "left-hand",
      70,
      "Left hand",
      64,
      197,
      8,
      9,
      palette.skinBase,
      2.5,
    ),
    ellipse(
      "right-hand",
      71,
      "Right hand",
      176,
      197,
      8,
      9,
      palette.skinBase,
      2.5,
    ),
    roundedRect(
      "neck",
      80,
      "Neck",
      108,
      119,
      24,
      24,
      8,
      palette.skinShadow,
      2.5,
    ),
  ];
}
