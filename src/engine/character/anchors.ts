import type { Point } from "../core/geometry";

/**
 * Stable semantic attachment points measured from the approved Wayfinder
 * scene. Coordinates use the character's logical scene space, not pixels.
 *
 * These are construction anchors, not visible geometry. Future modular parts
 * should attach to these named points rather than duplicating raw coordinates.
 */
export const wayfinderAnchors = {
  headCenter: { x: 120, y: 82 },
  crown: { x: 120, y: 21 },
  neckCenter: { x: 120, y: 131 },
  shoulderLeft: { x: 84, y: 145 },
  shoulderRight: { x: 156, y: 145 },
  handLeft: { x: 64, y: 197 },
  handRight: { x: 176, y: 197 },
  waistCenter: { x: 120, y: 195 },
  hipCenter: { x: 120, y: 205 },
  footLeft: { x: 100, y: 240 },
  footRight: { x: 140, y: 240 },
  earLeft: { x: 69, y: 86 },
  earRight: { x: 171, y: 86 },
  eyeLeft: { x: 101, y: 88 },
  eyeRight: { x: 139, y: 88 },
  hairPin: { x: 157, y: 70 },
  satchelCenter: { x: 164, y: 196 },
} as const satisfies Readonly<Record<string, Point>>;

export type WayfinderAnchorId = keyof typeof wayfinderAnchors;

export function getWayfinderAnchor(id: WayfinderAnchorId): Point {
  return wayfinderAnchors[id];
}
