# ChibiForge Implementation Task Breakdown

**Status:** Implementation Green granted; Slices A–C verified; Slice D construction foundation underway  
**Blueprint:** [IMPLEMENTATION_BLUEPRINT.md](IMPLEMENTATION_BLUEPRINT.md)  
**Architecture decisions:** [ARCHITECTURE_REVIEW.md](ARCHITECTURE_REVIEW.md)  
**Implementation status:** Engine/renderer verified; Wayfinder art direction approved; reusable head, hair, face, body, outfit and accessory layers implemented; live expression selector integrated

This document is the dependency-ordered implementation plan authorized by Implementation Green. It does not authorize scope expansion beyond the first chibi character vertical slice.

## 0. Current progress

The initial Vite/React/TypeScript shell, renderer-neutral engine, deterministic SVG renderer, Wayfinder scene, browser preview and exports are committed. The owner has approved the Wayfinder visual direction. The semantic anchor registry, reusable head/hair/face/body/outfit/accessory layers, live expression selector, fixed six-part Wayfinder registry/composer, and automatic translation attachment for opted-in local-space parts are committed. The composer validates slot/dependency/anchor/compatibility metadata and deterministically resolves part dependencies. GitHub Actions run #312 passed formatting, lint, typecheck, tests, build and both SVG exports before the latest composer attachment integration; the newest integration is awaiting CI. CI uses `npm ci` against the committed lockfile.

## 0. Delivery rules

- Work in small, reviewable vertical increments.
- Keep the core engine independent of React and browser APIs.
- Build one attractive hero character before procedural variation.
- Do not add future asset-family scaffolding without a working use case.
- Each task must include tests or visible evidence appropriate to its output.
- Do not mark a milestone complete until its acceptance criteria pass.

## 1. Slice A — Repository and quality gates

### A1. Project scaffold
- Create the Vite + React + TypeScript application.
- Enable strict TypeScript and consistent formatting/linting.
- Establish focused source modules without premature package publishing.
- Add scripts for dev, build, typecheck, lint, and test.

**Acceptance:** clean install succeeds; development server starts; production build, typecheck, lint, and test commands run in CI.

### A2. CI and repository hygiene
- Add CI workflow for install, typecheck, lint, unit tests, and build.
- Add `.gitignore`, lockfile, and concise contribution/development notes.
- Ensure CI uses the repository's committed lockfile.

**Acceptance:** a clean checkout passes CI with no manually installed dependencies.

## 2. Slice B — Core scene and SVG renderer

**Progress:** B1 core math, B2 renderer-neutral scene nodes/bounds/order/traversal, B3 validated `chibi-classic` style tokens, and B4 deterministic SVG serialization are implemented. Formatting, lint, typecheck, all unit tests, and production build have passed in CI.

### B1. Core math

**Status:** Complete
- Define logical coordinate units and numeric precision policy.
- Implement point, rectangle, bounds, and affine transform helpers.
- Add deterministic serialization helpers for numeric values.

**Acceptance:** unit tests cover transforms, bounds, negative coordinates, empty bounds, and numeric edge cases.

### B2. Scene graph

**Status:** Complete
- Implement only required node types: group, path, ellipse, rounded rectangle, and gradient.
- Define stable node identity and explicit layer metadata.
- Support transform, opacity, clipping, fill, stroke, cap, and join where needed.
- Add scene traversal and bounds calculation.

**Acceptance:** scene structures are serializable, deterministic, and contain no DOM or renderer-specific objects.

### B3. Style tokens

**Status:** Complete
- Define the first `chibi-classic` style profile.
- Centralize outline, fill, shadow, highlight, and semantic palette roles.
- Validate palette and style references.

**Acceptance:** the first hero character uses shared tokens; no generator hardcodes ad hoc outline or shading rules.

### B4. SVG serialization

**Status:** Complete
- Serialize scene nodes deterministically.
- Canonicalize numeric formatting, IDs, and attribute order.
- Escape all attribute/text values correctly.
- Validate layer metadata, geometry, clipping, opacity, and path command structure before serialization.
- Implement predictable viewBox and bounds framing.

**Acceptance:** repeated scene serialization is byte-stable; output renders correctly in supported browsers; malformed values are rejected.

## 3. Slice C — Hero character art approval

**Progress:** Complete. The Wayfinder is a fixed, named scene fixture. The browser studio renders the SVG directly from the shared engine, provides thumbnail/UI/detail inspection scales, and offers SVG and 2× PNG downloads. The owner approved the visual direction; the decision and preservation rules are recorded in [VISUAL_REVIEW.md](VISUAL_REVIEW.md).

### C1. Hand-authored hero

**Status:** Complete; owner-approved
- Construct one full-body chibi character from code-defined geometry.
- Establish silhouette, head/body ratio, face focal hierarchy, outline hierarchy, palette, and restrained shading.
- Use a neutral background and a simple presentation frame only for review.

**Acceptance:** met. The character was approved at thumbnail, normal UI, and enlarged inspection sizes. Preserve the fixed fixture as the visual baseline.

### C2. Reference fixture

**Status:** Fixed scene fixture, deterministic SVG tests, and CI SVG artifact implemented; owner visual approval recorded
- Save the approved character as a fixed fixture.
- Record the spec/configuration and style profile used to produce it.
- Export SVG and raster review images.
- Generate a reproducible SVG fixture with `npm run export:wayfinder` and publish it from CI.

**Acceptance:** met. The fixture can be regenerated exactly from committed inputs and used as the baseline for future visual comparisons.

## 4. Slice D — Typed character system

**Progress:** Initial semantic anchors are implemented in `src/engine/character/anchors.ts`, exported from the character API, and covered by tests. The anchor and extraction contract is documented in [CHARACTER_CONSTRUCTION_SPEC.md](CHARACTER_CONSTRUCTION_SPEC.md). The initial registry and deterministic composer now implement a fixed six-part Wayfinder assembly. Tests cover stable facial feature IDs, anchor alignment, seven expression profiles, hair/head/accessory/body/outfit layers, missing requirements, duplicate slots and providers, explicit incompatibilities, duplicate selections, and dependency cycles. The fixed scene is still assembled from absolute Wayfinder-frame geometry; local anchor transforms, part bounds, body/pose compatibility and full occlusion constraints remain outstanding.

### D1. Character specification
- Define versioned `CharacterSpec` using stable registered component IDs.
- Separate authored overrides from generated choices.
- Validate external data with Zod.
- Add normalization with explicit defaults and typed validation errors.

**Acceptance:** valid fixtures parse; invalid IDs, colours, and incompatible fields return actionable errors.

### D2. Resolved character
- Define `ResolvedCharacter` with selected component IDs, normalized values, resolved palette tokens, root seed, generator version, and style version.
- Ensure a resolved character can be persisted and inspected without rerunning procedural selection.

**Acceptance:** a resolved character is complete enough to reproduce composition without random decisions.

### D3. Parts, anchors, and compatibility
- [x] Establish the first semantic anchor registry from the approved hero.
- [x] Extract the first face feature builder and seven expression profiles.
- [x] Extract the approved Wayfinder hairstyle as a reusable, asymmetric scene layer.
- [x] Extract the head silhouette, ears and lower-face shading into a reusable head layer.
- [x] Extract the body foundation (trousers, hands and neck) from the approved hero.
- [x] Extract outfit layers (cloak, sleeves, tunic, belt, scarf and footwear) with original layer ordering.
- [x] Extract the fixed satchel accessory layer and position it from the satchelCenter anchor.
- [ ] Expand the slot model for multiple accessory channels and register additional curated parts.
- [x] Add a translation-only anchor attachment helper with transform-composition and group-root tests.
- [x] Integrate local anchor positions and automatic attachment metadata into registered component composition.
- [ ] Add rotation/scale-aware attachment, component bounds, allowed body/pose profiles, and semantic occlusion constraints.

**Acceptance:** missing anchors, incompatible combinations, and ordering cycles fail with typed errors and useful diagnostics. The initial anchor registry alone does not satisfy this full acceptance criterion.

### D4. Expressions

**Status:** Refined implementation complete; internal visual review passed; owner sign-off pending
- [x] Implement neutral, happy, delighted, sad, angry, surprised, and sleepy profiles.
- [x] Change controlled eye, brow, mouth, and blush features while retaining stable feature IDs and eye anchors.
- [x] Generate and internally review a seven-expression reference sheet at normal UI inspection size.
- [x] Refine delighted, surprised, sad and angry profiles where initial distinctions were too subtle.
- [ ] Obtain owner visual sign-off on the expression reference sheet.

**Acceptance:** all seven expressions are visibly distinguishable at normal UI size and pass the reference sheet review. Code-level profile coverage alone does not satisfy visual acceptance.

## 5. Slice E — Controlled procedural variation

### E1. Seeded random streams
- Implement a documented seeded PRNG.
- Derive named independent streams for hair, outfit, accessories, and expression.
- Prohibit ambient global randomness in generation modules.

**Acceptance:** same seed and inputs reproduce the same resolved character; changing one category's candidate list does not reshuffle unrelated categories.

### E2. Curated variation catalogue
- Add a deliberately small number of compatible hair, outfit, and accessory definitions.
- Define allowed combinations and palette compatibility.
- Keep a known set of named fixtures and seeds.

**Acceptance:** generated variants are valid, visually coherent, and not merely random combinations of incompatible parts.

## 6. Slice F — Browser adapter and playground

### F1. Browser raster adapter

**Status:** Initial Canvas-based 2× PNG export implemented; scale validation and engine-boundary tests pass; cross-browser validation pending
- Convert the shared scene/SVG representation to Canvas output.
- Support explicit pixel dimensions, pixel ratio, background, and fit/padding options.
- Keep Blob creation and browser download helpers outside the platform-neutral engine.
- Guard the engine boundary with a test that rejects React and browser globals in production engine modules.

**Acceptance:** same scene exports at multiple sizes; core modules have no DOM imports; errors are reported for unsupported output features.

### F2. Playground
- [x] Add a live seven-preset expression selector with happy as the default and selected-expression SVG/PNG export.
- Show character preview and zoom.
- Add controls for seed, expression, hair, outfit, palette, and accessory.
- Add generate variation, reset fixture, layer visibility, and side-by-side comparison.
- Show normalized spec and resolved choices.
- Add copy JSON and export SVG/PNG.

**Acceptance:** every playground operation calls the same public engine API available to external consumers; controls are labelled and keyboard accessible.

## 7. Slice G — Release readiness

- Add a concise quick-start that renders and exports a character without the playground.
- Document schema/versioning and deterministic reproduction.
- Run all tests and visual fixtures from a clean checkout.
- Review the complete reference sheet and record final visual approval.
- Verify no accidental dependency from core into UI/browser adapters.

**Acceptance:** all Implementation Green criteria in the blueprint pass. The release is a reusable character-rendering slice, not a promise that future asset families are already implemented.

## 8. Explicitly deferred

- Creature, monster, item, weapon, potion, furniture, and environment generators
- Isometric room composition
- Full skeletal animation or timeline editor
- WebGL/WebGPU
- Published multi-package distribution
- Node raster export
- User scripting/plugin API

Revisit deferred items only after the first character vertical slice is stable and used by at least one consuming game or prototype.

## 9. Handoff checklist

Before an implementation agent starts:
- [ ] Confirm `IMPLEMENTATION_BLUEPRINT.md` and `ARCHITECTURE_REVIEW.md` are read.
- [ ] Confirm the core/browser boundary and three-stage asset model are understood.
- [ ] Start with Slice A only; do not implement the whole roadmap in one pass.
- [ ] Report changed files, commands run, test results, and visual evidence.
- [x] Record owner approval of the Wayfinder visual direction before modular extraction.