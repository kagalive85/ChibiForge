# Character Construction Specification

**Status:** Fixed Wayfinder part registry, compatibility validation, deterministic dependency ordering, translation-only anchor attachment helper, reusable component layers, and expression-driven face layer implemented  
**Reference fixture:** `src/engine/character/hero.ts`  
**Anchor registry:** `src/engine/character/anchors.ts`  
**Style baseline:** `chibi-classic` v1

## 1. Purpose

Turn the approved Wayfinder illustration into the first reusable character construction system without changing its visual identity. The fixed scene remains the visual source of truth while reusable definitions are extracted incrementally.

This specification governs the first chibi character family only. It does not authorize unrelated asset families or unrestricted random assembly.

## 2. Coordinate contract

- Character construction uses logical scene units; output pixels are a renderer concern.
- The Wayfinder's central axis is x = 120.
- The authored character occupies approximately x = 39–201 and y = 10–251.
- Anchor positions are semantic attachment references, not visible scene nodes.
- New parts should be authored in local coordinates where practical, then positioned using an explicit anchor-to-anchor transform.
- Do not silently reinterpret or rescale the reference fixture when adding anchors.

## 3. Initial semantic anchor registry

The first registry is deliberately small and grounded in the approved scene:

| Anchor | Logical point | Intended use |
|---|---:|---|
| headCenter | (120, 82) | Head placement and facial coordinate frame |
| crown | (120, 21) | Hair volume and headwear |
| neckCenter | (120, 131) | Head-to-torso attachment |
| shoulderLeft | (84, 145) | Left sleeve, arm, shoulder equipment |
| shoulderRight | (156, 145) | Right sleeve, arm, shoulder equipment |
| handLeft | (64, 197) | Held props and hand accessories |
| handRight | (176, 197) | Held props and hand accessories |
| waistCenter | (120, 195) | Belt, waist layers, hanging equipment |
| hipCenter | (120, 205) | Leg and lower-body composition |
| footLeft | (100, 240) | Left footwear and ground contact |
| footRight | (140, 240) | Right footwear and ground contact |
| earLeft / earRight | (69, 86) / (171, 86) | Hair and head accessory clearance |
| eyeLeft / eyeRight | (101, 88) / (139, 88) | Face feature placement |
| hairPin | (157, 70) | Reference point for hair accessory placement |
| satchelCenter | (164, 196) | Reference point for waist/side accessory placement |

These coordinates are a stable first-pass construction map. They are not claims that each point is the geometric centroid of the corresponding shape. Refine only when a concrete reusable part demonstrates a mismatch, and preserve backward compatibility or version the anchor set if saved specs begin depending on it.

## 4. Construction layers

The first modular extraction should follow these semantic groups:

1. **Body foundation:** torso silhouette, neck, hips, arms, hands, legs, feet.
2. **Head foundation:** head silhouette, ears, face coordinate frame.
3. **Face assembly:** eye whites, irises, pupils, highlights, brows, nose, mouth, blush and optional lower-face shading.
4. **Hair assembly:** back hair, main silhouette, fringe, highlights and optional ornaments.
5. **Outfit assembly:** base garment, sleeves, tunic panels, belt, cloak/cape, scarf and footwear.
6. **Accessories:** straps, bags, buckles, pins and held props.

Keep the first extraction visually identical to the fixed Wayfinder. Do not combine extraction with a redesign or palette refresh.

## 5. Attachment and composition rules

- Every attachable part declares the slot it requires and the anchor it provides.
- A part may declare optional anchors for secondary attachments.
- Anchor identifiers are semantic and stable; they must not be inferred from array positions or display labels.
- Composition applies explicit transforms; it must not mutate source part geometry.
- Draw order is declared through semantic ordering constraints and resolved deterministically.
- Missing required anchors, incompatible body profiles and ordering cycles are errors with actionable diagnostics.
- Mirroring is opt-in per part. Asymmetrical details (hair fringe, satchel, pins, straps) must not be mirrored automatically.
- Visual overlap is intentional only when represented by the declared draw-order relationship.

The first fixed implementation is `src/engine/character/composition.ts`. Its six registered Wayfinder components declare their slots, required parts, required/provided anchors and mirror policy. Validation covers unknown/duplicate part IDs, duplicate slots/providers, missing required parts/anchors, explicitly incompatible IDs and dependency cycles. The composer resolves the required-part graph deterministically, then sorts scene nodes by their existing numeric `layer.order` values. A separate `attachSceneNodesAtAnchor()` helper provides translation-only attachment for local scene nodes; it composes with existing node transforms, supports group-root transforms and does not mutate source geometry. Registered components can opt into automatic placement with `anchorPositions` and `attachment` metadata; the composer resolves the target anchor from required parts and applies the translation. The six fixed Wayfinder builders remain in the original reference coordinates with no transforms. Rotation/scale-aware attachment, component bounds, body/pose compatibility and semantic occlusion constraints remain to be implemented.

## 6. Face and expression contract

Face identity and expression are separate concerns. The face assembly owns stable feature placement; an expression preset changes only controlled feature parameters and/or feature geometry. The first implementation lives in `src/engine/character/face.ts` and is exposed through `createWayfinderFace()`. The approved hairstyle is separately extracted in `src/engine/character/hair.ts` and exposed through `createWayfinderHair()`; its asymmetric silhouette is explicitly not mirrorable by default. The body foundation (trousers, hands and neck) is extracted in `src/engine/character/body.ts` and exposed through `createWayfinderBody()`. Outfit geometry (cloak, tunic, sleeves, belt, scarf and footwear) is extracted in `src/engine/character/outfit.ts` and exposed through `createWayfinderOutfit()`. The satchel, strap, flap and button are extracted in `src/engine/character/accessories.ts` and exposed through `createWayfinderAccessories()`, positioned from the `satchelCenter` semantic anchor.

The initial seven expression profiles are implemented: neutral, happy, delighted, sad, angry, surprised and sleepy. The face builder preserves stable feature IDs and the approved eye anchor positions. It varies eye openness, iris offset, brow shape, mouth geometry and blush intensity. The fixed Wayfinder fixture uses the `happy` profile to preserve its approved expression.

This is the refined first expression pass, not final visual sign-off for all seven faces. Internal review of the generated reference sheet confirmed improved separation among delighted, surprised, sad and angry. The default happy profile preserves its original brow order. Owner review of the reference sheet is still required before the expression system is considered complete.

## 7. Extraction sequence

1. Record and test the Wayfinder anchor registry.
2. [x] Extract the head silhouette, ears and lower-face shading into a reusable head layer without changing the approved fixture.
3. [x] Extract face features into a reusable builder and implement the seven named expression profiles.
4. [x] Generate and internally review the expression set; refine the profiles while preserving the approved happy fixture.
5. Obtain owner visual sign-off on the seven-expression reference sheet.
6. [x] Extract the approved Wayfinder's fixed asymmetric hairstyle into a reusable scene layer, preserving its back/front/fringe/highlight and ornament draw order.
7. Expand hair into a small bounded set of compatible silhouette/fringe definitions.
8. [x] Extract the fixed body foundation and outfit layers, retaining the approved draw-order values.
9. [x] Extract the fixed satchel, strap, flap and button as an anchored accessory layer.
10. Extract remaining accessory slots and compatibility constraints.
11. [x] Register the six fixed Wayfinder components and validate slots, dependencies, anchor requirements/providers, explicit incompatibilities and dependency cycles.
12. [x] Compose the approved Wayfinder through deterministic dependency ordering and preserve the fixture SVG byte-for-byte.
13. [x] Add and test a translation-only anchor attachment helper for local scene nodes.
14. Integrate part-local anchor definitions and automatic attachment in the composer; add rotation/scale-aware transforms, bounds, body/pose compatibility and semantic occlusion constraints.
15. Add a small curated variation set only after each extracted group has a stable visual review.

## 8. Acceptance criteria

- The original Wayfinder fixture remains byte-stable unless an intentional visual change is separately reviewed.
- Anchor IDs are stable, finite, documented and covered by tests.
- Reusable parts can be composed without embedding absolute whole-character coordinates.
- Composition is deterministic and does not use ambient randomness.
- Required attachment and ordering failures produce typed, actionable diagnostics.
- The extracted reference character matches the approved fixture at thumbnail, UI and detail sizes.
- No procedural randomization is introduced until the extracted parts have passed visual review as a coherent system.

## 9. Non-goals

This specification does not define a general-purpose skeletal rig, animation timeline, 3D model, image-generation pipeline, or unrestricted combinatorial character generator. Those remain out of scope for the first reusable chibi character slice.
