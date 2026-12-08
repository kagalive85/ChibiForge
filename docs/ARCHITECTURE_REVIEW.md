# ChibiForge Architecture Review

**Review:** 0.1  
**Reviewed baseline:** Implementation Blueprint 0.1 and current engine charter, art direction, and architecture documents  
**Outcome:** Architecture approved; Implementation Green granted after consistency pass  
**Implementation status:** Not started; design approval authorizes Slice A

## 1. Executive assessment

The proposed direction is sound: TypeScript, a renderer-neutral scene representation, SVG-first output, deterministic generation, and a focused chibi character vertical slice are a sensible foundation. The scope discipline is also correct.

The review identified several contracts that need to be explicit before implementation. These are not reasons to restart the design. They are refinements that prevent browser-specific behavior, accidental nondeterminism, and vague component interfaces from becoming structural problems.

## 2. Review findings and resolutions

### R1 — Separate the engine from the playground
**Finding:** React and browser APIs must not become transitive requirements of the reusable engine. The earlier PNG API returned a browser `Blob`, which implicitly made the public engine API browser-specific.

**Resolution:** Keep the core generation, scene graph, and SVG serialization platform-neutral. Put browser Canvas rasterization and download helpers in a browser adapter used by the playground. A future Node adapter may use a compatible raster backend without changing character specifications or scene generation.

**Required boundary:** `core`, `schema`, `style`, `scene`, `character`, and SVG serialization must not import React, Vite, DOM types, `window`, or `document`.

### R2 — Define the canonical asset and resolved-scene boundary
**Finding:** The blueprint described both a `CharacterSpec` and a `CharacterScene`, but did not fully distinguish authored intent from resolved procedural choices.

**Resolution:** Preserve three distinct stages:
1. `CharacterSpec`: serializable user-authored intent and explicit overrides.
2. `ResolvedCharacter`: a fully resolved, deterministic record of selected component IDs, normalized values, palette tokens, and generation metadata.
3. `CharacterScene`: renderer-neutral geometry and style primitives ready for output.

Rendering must never make new procedural choices. The same resolved character must produce the same scene regardless of renderer.

### R3 — Remove ambiguous seed ownership
**Finding:** The initial spec had a seed while the generation request also had a variation seed. This creates unclear precedence and makes reproduction harder.

**Resolution:** A generation request owns the root seed. The saved spec contains authored choices and overrides, not hidden random state. The resolved character records the effective root seed, generator version, style version, and resolved choices. If a spec needs to be a complete frozen result, save the `ResolvedCharacter` or its resolved choices rather than relying on future random selection.

### R4 — Use semantic tokens rather than unconstrained strings
**Finding:** Several fields such as `eyeStyle`, `expression`, `hair.style`, and `skinTone` were typed as plain strings. That is flexible but does not define a discoverable or valid component catalogue.

**Resolution:** Use stable IDs backed by registered definitions and schemas. Colours should reference palette/style tokens where possible; explicit colour overrides must be validated and normalized. Unknown IDs should produce actionable typed errors. Do not silently substitute a different style or component.

### R5 — Make compatibility and occlusion data-driven
**Finding:** A fixed illustrative draw-order list is a useful starting point, but it cannot handle every pose, hairstyle, held prop, or future creature/item family.

**Resolution:** Each component definition declares required attachment slots, provided anchors, compatibility constraints, and ordering relationships. The composer resolves ordering deterministically and reports missing anchors, incompatible combinations, and ordering cycles. The familiar layer list remains the default character profile, not a universal hard-coded law.

### R6 — Specify renderer parity and numeric stability
**Finding:** Stable SVG output was required, but float formatting, attribute ordering, IDs, gradients, clipping, and bounds were not sufficiently constrained. The Canvas path also risked becoming a second implementation of visual rules.

**Resolution:** The scene graph is the sole source of visual geometry. SVG and raster adapters consume the same scene. Define canonical numeric formatting, stable node IDs, stable attribute ordering, and explicit bounds/viewBox policy. Renderer-specific effects must be capability-declared; unsupported features should return a typed error or documented fallback, never silently disappear.

### R7 — Separate generation dimensions from render dimensions
**Finding:** The initial request put output width, height, and padding alongside generation. These values affect framing/export rather than the character's identity.

**Resolution:** Keep generation independent of output dimensions. Rendering/export options own width, height, fit, padding, background, and pixel ratio. This allows one resolved character and scene to be rendered at many sizes.

### R8 — Version every source of visual behavior
**Finding:** Schema versioning was described, but style profiles, component definitions, and generator algorithms can also change saved output.

**Resolution:** Record `schemaVersion`, `generatorVersion`, `styleId`, and `styleVersion` in resolved output. Treat changes to a component's meaning or visual geometry as versioned changes. Preserve old resolved outputs or provide explicit migrations; never silently reinterpret saved specifications.

### R9 — Keep the first vertical slice visually narrow but complete
**Finding:** The proposed first-slice component list could encourage a broad catalogue before one character has been art-directed.

**Resolution:** First create one hero character with a deliberately small number of hand-authored parts. Approve the reference render at thumbnail, normal UI, and enlarged inspection sizes. Only then split it into modular definitions and add a few compatible variants. Six expressions and a few hair/outfit/accessory options are enough to prove the system; dozens of options are not required.

### R10 — Make visual review a real gate
**Finding:** A visual regression sheet was mentioned, but no explicit review process or fixture ownership was defined.

**Resolution:** Keep a small named fixture set with fixed specs and seeds. Every intentional visual change must include updated render evidence and a short note describing the intended improvement. Automated image diffs flag changes; a human decides whether the art is better.

## 3. Confirmed technology choices

| Concern | Decision |
|---|---|
| Language | TypeScript strict mode |
| App/build | Vite + React playground |
| Schema validation | Zod at external boundaries |
| Tests | Vitest |
| Canonical representation | Renderer-neutral typed scene graph |
| Vector output | Deterministic SVG serializer |
| Browser raster | Separate Canvas/browser adapter |
| Core runtime | No React or DOM dependency |
| Randomness | Explicit seeded PRNG with independent named streams |
| GPU | Deferred |
| Package publishing | Deferred until public API is proven |

## 4. Revised public pipeline

```text
CharacterSpec + GenerationRequest
              |
              v
       Validate / Normalize
              |
              v
      Seeded Component Resolver
              |
              v
       ResolvedCharacter
              |
              v
      Character Composition
  (anchors, constraints, occlusion)
              |
              v
        CharacterScene
          /       \
         v         v
    SVG Adapter  Browser Raster Adapter
         |         |
         v         v
        SVG       PNG / Blob
```

## 5. Remaining implementation-time decisions

These do not block the design gate but must be recorded when the scaffold is created:
- Exact package manager and lockfile policy
- Exact test/browser automation runner for screenshot fixtures
- Node raster adapter choice, if/when a Node export target is required
- Whether scene graph public types are exported directly or wrapped behind a narrower API
- Exact target browsers and minimum supported versions

Do not add a dependency merely because it is conventional. Each dependency must have a clear job in the first slice.

## 6. Review conclusion

**Architecture direction: approved. Implementation Green: granted.**

The required clarifications have been incorporated into the implementation blueprint and dependency-ordered task breakdown. The cross-document consistency pass confirmed that the three-stage asset model, request-owned seed, semantic component IDs, platform-neutral engine boundary, browser raster adapter, versioning, renderer parity, and visual approval gate are represented consistently.

This is a design authorization to begin implementation, not a claim that code exists or that tests pass. Implementation status remains **not started**. The implementation agent is authorized to begin with Slice A only and must follow the task breakdown in order.

The hand-authored hero character remains a mandatory human visual approval gate before modular catalogue expansion and procedural variation.

## 7. Decision log

| ID | Decision | Status |
|---|---|---|
| ADR-001 | TypeScript and strict mode | Accepted |
| ADR-002 | Renderer-neutral scene graph | Accepted |
| ADR-003 | SVG-first vector output | Accepted |
| ADR-004 | Browser rasterization isolated in adapter | Accepted |
| ADR-005 | React playground isolated from core | Accepted |
| ADR-006 | Explicit root seed and named random streams | Accepted |
| ADR-007 | Versioned specs, generator, styles, and resolved output | Accepted |
| ADR-008 | One hero character before broad component catalogue | Accepted |
| ADR-009 | GPU backend deferred | Accepted |
| ADR-010 | Publishable package split deferred | Accepted |