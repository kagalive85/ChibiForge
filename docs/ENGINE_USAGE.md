# ChibiForge Engine Usage

This page documents the currently implemented vertical slice. It is not a promise that the future character-specification or procedural-generation APIs already exist.

## 1. Render a character to SVG

The engine API is platform-neutral. It accepts a renderer-neutral scene and returns an SVG string.

```ts
import {
  createWayfinderHero,
  renderCharacterSvg,
} from "./engine";

const scene = createWayfinderHero();

const svg = renderCharacterSvg(scene, {
  width: 768,
  padding: 24,
});

// `svg` is a deterministic string. It does not create a Blob,
// touch the DOM, or require React.
```

If only one output dimension is supplied, the SVG renderer derives the other dimension from the scene's padded bounds. Supplying both dimensions sets the output dimensions while preserving the scene inside the SVG viewBox.

## 2. Use the initial style profile

The first character uses the versioned `chibi-classic` style profile. Palette roles are semantic rather than component-specific color literals.

```ts
import {
  getStyleProfile,
  validateStyleProfile,
} from "./engine";

const style = getStyleProfile("chibi-classic");
validateStyleProfile(style);

const cloakColor = style.palette.roles.capeBase;
```

The current profile includes semantic roles for outline, skin, hair, eyes, cloth, cape, leather, accent, and footwear. The Wayfinder fixture uses only colors resolved from these semantic roles; its authored scene contains no standalone color literals. Style IDs and versions are explicit so future visual changes can be versioned rather than silently altering existing fixtures.

## 3. Export a reproducible SVG fixture

Run the Vite-powered export command from the repository root:

```bash
npm run export:wayfinder
```

It writes `artifacts/wayfinder.svg` from the committed Wayfinder scene and renderer. The generated directory is ignored by Git. CI also publishes this SVG as a downloadable workflow artifact.

## 4. Build the Wayfinder face with an expression

The character API exposes reusable head, hair, body, outfit, accessory and face layers. `createWayfinderHead()` builds the fixed head silhouette and ears; `createWayfinderHair()` builds the approved asymmetric hairstyle; `createWayfinderBody()` builds the trousers, hands and neck; `createWayfinderOutfit()` builds the cloak, sleeves, tunic, belt, scarf and footwear; and `createWayfinderAccessories()` builds the satchel from its semantic anchor. These builders retain the approved reference node IDs and draw-order values. `createWayfinderFace()` builds the changeable facial features. The fixed Wayfinder uses the `happy` profile, which preserves the approved reference expression.

```ts
import {
  createWayfinderAccessories,
  createWayfinderBody,
  createWayfinderFace,
  createWayfinderHair,
  createWayfinderHead,
  createWayfinderOutfit,
  type FaceExpression,
} from "./engine";

const expression: FaceExpression = "surprised";
const head = createWayfinderHead();
const hair = createWayfinderHair();
const body = createWayfinderBody();
const outfit = createWayfinderOutfit();
const accessories = createWayfinderAccessories();
const facialFeatures = createWayfinderFace(expression);
```

The supported profiles are `neutral`, `happy`, `delighted`, `sad`, `angry`, `surprised`, and `sleepy`. Feature IDs and eye anchor positions remain stable across expressions. The studio includes a live expression selector with `happy` as its default. SVG and PNG export use the currently selected expression. The latest expression sheet has been internally reviewed for differentiation; owner visual sign-off is still pending.

Generate all seven complete-character SVG fixtures with:

```bash
npm run export:expressions
```

This writes one SVG per expression plus a self-contained `index.html` gallery to `artifacts/expressions/`. Open the gallery in a browser to compare the complete character at a glance. CI publishes the gallery and SVG set as `wayfinder-expression-fixtures`.

## 5. Attach a local part to a semantic anchor

Use the translation-only attachment helper when a part is authored in its own local coordinate frame:

```ts
import {
  attachSceneNodesAtAnchor,
  getWayfinderAnchor,
} from "./engine";

const attached = attachSceneNodesAtAnchor(
  localPartNodes,
  localAttachmentPoint,
  getWayfinderAnchor("hairPin"),
);
```

The helper returns new scene nodes, moves the supplied source anchor to the target point, and composes with any existing node transform. A group receives one root transform so its descendants inherit the same offset. It does not mutate the original nodes. Registered components can opt into this path by declaring `anchorPositions` and `attachment` metadata; the composer resolves the target anchor from its required parts and applies the translation automatically. The six approved Wayfinder components remain untransformed and retain their original reference-frame geometry. Rotation/scale-aware attachment remains future work.

## 6. Export in a browser

Browser-specific downloads are deliberately outside the engine entry point.

```ts
import { downloadSvg, downloadSvgAsPng } from "./browser/svg";

downloadSvg(svg, "wayfinder.svg");

// Rasterize the same SVG at twice its intrinsic pixel dimensions.
await downloadSvgAsPng(svg, "wayfinder.png", 2);
```

PNG export uses the browser's SVG image decoding and Canvas APIs. It supports scale multipliers greater than zero and up to four. Browser capability and download permissions can affect whether a download succeeds.

## 7. Current limitations

- The Wayfinder is a fixed hand-authored scene, not yet a generated character.
- CharacterSpec, ResolvedCharacter, external schema validation, seeded selection, general local-coordinate composition, part bounds, body/pose compatibility, and the broader variation catalogue are future slices. The first fixed Wayfinder registry and composer are implemented in `character/composition.ts`: they validate registered slots, required parts, required/provided anchors, explicit incompatibilities, mirroring policy metadata, duplicate selections/providers, local anchor coordinates, and dependency cycles. The composer resolves dependencies deterministically, automatically translates opted-in local-space parts to their required anchors, and then applies the existing numeric scene-layer order. `attachSceneNodesAtAnchor()` is also exposed as a standalone translation-only helper.
- The SVG renderer supports the current scene node types and explicit gradients; unsupported effects are not silently approximated.
- The browser PNG adapter has automated scale validation but still needs cross-browser output review.
- The Wayfinder visual direction and fixed happy expression are owner-approved. The refined seven-expression set has passed internal review; owner sign-off on the expression sheet remains pending.

## 8. Quality checks

Run the following from the repository root:

```bash
npm ci
npm run format
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

The test suite covers geometry, scene ordering and bounds, style validation, deterministic SVG serialization, browser-adapter scale validation, the platform-neutral engine boundary, semantic anchors, translation-based local attachment, accessory anchors, body/outfit layer construction, compatibility validation, deterministic part dependency ordering, fixture-hash preservation, and face-expression construction/rendering.
