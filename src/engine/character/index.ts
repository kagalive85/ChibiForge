export { attachSceneNodesAtAnchor } from "./attachments";
export {
  CharacterCompositionError,
  composeWayfinderCharacter,
  defaultWayfinderPartIds,
  resolveCharacterPartOrder,
  validateCharacterPartSelection,
  wayfinderComponentRegistry,
} from "./composition";
export type {
  CharacterCompositionIssue,
  CharacterCompositionIssueCode,
  CharacterPartAttachment,
  CharacterPartDefinition,
  CharacterPartRegistry,
  CharacterPartSlot,
  MirrorPolicy,
  WayfinderPartId,
} from "./composition";
export { createWayfinderAccessories } from "./accessories";
export { createWayfinderBody } from "./body";
export { createWayfinderOutfit } from "./outfit";
export { getWayfinderAnchor, wayfinderAnchors } from "./anchors";
export type { WayfinderAnchorId } from "./anchors";
export { createWayfinderFace, getExpressionProfile } from "./face";
export { createWayfinderHair } from "./hair";
export { createWayfinderHead } from "./head";
export type { FaceExpression } from "./face";
export { countHeroParts, createWayfinderHero, wayfinderHero } from "./hero";
