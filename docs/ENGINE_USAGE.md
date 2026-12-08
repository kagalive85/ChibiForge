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

The character API exposes reusable head, hair, accessory and face layers. `createWayfinderHead()` builds the fixed head silhouette and ears; `createWayfinderHair()` builds the approved asymmetric hairstyle; `createWayfinderFace()` builds the changeable facial features. The fixed Wayfinder uses the `happy` profile, which preserves the approved reference expression. The body and outfit constructors preserve the reference geometry and original layer IDs/draw order; the satchel is a separate anchored accessory layer. Its satchel is a separate anchored accessory layer, available through `createWayfinderAccessories()`.

```ts
import {
  createWayfinderFace,
  createWayfinderHair,
  createWayfinderHead,
  type FaceExpression,
} from "./engine";

const expression: FaceExpression = "surprised";
const head = createWayfinderHead();
const hair = createWayfinderHair();
const facialFeatures = createWayfinderFace(expression);
```

The supported profiles are `neutral`, `happy`, `delighted`, `sad`, `angry`, `surprised`, and `sleepy`. Feature IDs and eye anchor positions remain stable across expressions. The current profiles are an initial implementation; inspect the generated reference fixtures before treating the expression set as visually final.

Generate all seven complete-character SVG fixtures with:

```bash
npm run export:expressions
```

This writes one SVG per expression plus a self-contained `index.html` gallery to `artifacts/expressions/`. Open the gallery in a browser to compare the complete character at a glance. CI publishes the gallery and SVG set as `wayfinder-expression-fixtures`.

## 5. Export in a browser

Browser-specific downloads are deliberately outside the engine entry point.

```ts
import { downloadSvg, downloadSvgAsPng } from "./browser/svg";

downloadSvg(svg, "wayfinder.svg");

// Rasterize the same SVG at twice its intrinsic pixel dimensions.
await downloadSvgAsPng(svg, "wayfinder.png", 2);
```

PNG export uses the browser's SVG image decoding and Canvas APIs. It supports scale multipliers greater than zero and up to four. Browser capability and download permissions can affect whether a download succeeds.

## 6. Current limitations

- The Wayfinder is a fixed hand-authored scene, not yet a generated character.
- CharacterSpec, ResolvedCharacter, seeded component selection, reusable part composition, and compatibility rules are future slices. Initial semantic Wayfinder anchors and seven expression profiles are implemented, but the broader component system is not.
- The SVG renderer supports the current scene node types and explicit gradients; unsupported effects are not silently approximated.
- The browser PNG adapter has automated scale validation but still needs cross-browser output review.
- The Wayfinder visual direction is owner-approved. The seven-expression set still requires a visual reference-sheet review before it is considered complete.

## 7. Quality checks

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

The test suite covers geometry, scene ordering and bounds, style validation, deterministic SVG serialization, browser-adapter scale validation, the platform-neutral engine boundary, semantic anchors, accessory anchors, body/outfit layer construction, and face-expression construction/rendering.
