# ChibiForge Architecture

**Status:** Reviewed architecture baseline; first renderer and character fixture implemented  
**Implementation:** Rendering foundation complete; reusable character construction underway  
**Review record:** [ARCHITECTURE_REVIEW.md](ARCHITECTURE_REVIEW.md)  
**Detailed contracts:** [IMPLEMENTATION_BLUEPRINT.md](IMPLEMENTATION_BLUEPRINT.md) · [CHARACTER_CONSTRUCTION_SPEC.md](CHARACTER_CONSTRUCTION_SPEC.md)

## 1. Architectural objective

Keep asset definitions independent from rendering technology and runtime environment. A character is described as structured data, resolved into explicit choices, composed into a renderer-neutral scene, and rendered by interchangeable adapters.

## 2. Canonical pipeline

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

Generation makes procedural choices. Composition turns resolved components into geometry. Rendering only translates the scene into an output format; it does not reroll or reinterpret asset choices.

## 3. Three core data stages

- **CharacterSpec:** versioned authored intent and explicit overrides.
- **ResolvedCharacter:** fully resolved component IDs, normalized values, palette tokens, selected variants, root seed, generator version, and style version.
- **CharacterScene:** renderer-neutral geometry, transforms, bounds, and style primitives.

This separation allows the same resolved character to be rendered consistently by different backends and allows an asset to be reproduced without rerunning random selection.

## 4. Technology decisions

### TypeScript
Use TypeScript strict mode for public types, schemas, deterministic generation, and renderer interfaces.

### SVG
SVG is the first vector output adapter. It suits the outlined reference style, scales cleanly, and is inspectable. Serialization must canonicalize numeric formatting, IDs, attribute ordering, bounds, and viewBox framing.

### Browser raster adapter
Canvas-based PNG export belongs in a browser-specific adapter. It consumes the same CharacterScene and must not duplicate character geometry or style decisions. Browser download helpers also live here.

### Core runtime boundary
Core generation, scene construction, and SVG serialization must not import React, Vite, DOM types, window, or document. The platform-neutral public API must not return browser-only Blob values.

### Playground
Use React + Vite for the interactive browser playground. It calls the public engine API and contains no character geometry rules.

### Validation and tests
Use Zod at external data boundaries and Vitest for unit and renderer tests. A boundary test guards the engine against React and browser API dependencies. Use fixed visual fixtures and browser screenshots for human-reviewed visual regression.

### GPU and publishing
Defer WebGL/WebGPU until a concrete requirement or profiling justifies it. Defer separately published packages until the internal public API has proven stable.

## 5. Conceptual module boundaries

- **core:** IDs, numeric helpers, transforms, bounds, seeded PRNG
- **schema:** versioned asset schemas, validation, defaults, migrations
- **style:** palettes, semantic colour tokens, stroke and shading tokens, style profiles
- **scene:** typed scene nodes, groups, paths, shapes, gradients, layers, transforms
- **generators:** deterministic variant resolution and compatibility rules
- **character:** character specs, part definitions, anchors, composition, expressions
- **render-svg:** canonical SVG serialization
- **adapters/browser:** Canvas rasterization, PNG Blob creation, browser downloads
- **playground:** React inspection and authoring UI
- **fixtures:** curated fixed-spec and fixed-seed visual examples

Keep these as focused source modules initially. Do not create empty packages for future asset families.

## 6. Dependency direction

```text
playground ---> public engine API <--- browser adapter
                    |
          +---------+---------+
          |                   |
      character           render-svg
          |                   |
      generators             scene
          |                   |
       schema                core
          |
        style
```

The diagram is conceptual: shared types may be imported by multiple modules, but the core must remain UI- and DOM-free. Browser adapters depend on the engine; the engine never depends on the browser adapter.

## 7. Determinism and versioning

- The generation request owns the root seed; CharacterSpec contains authored choices, not hidden random state.
- Derive named independent random streams for hair, outfit, accessories, and expression.
- Never use ambient global randomness in generation code.
- Sort any collections whose order can affect output.
- Record schemaVersion, generatorVersion, styleId, and styleVersion in resolved output.
- Version changes to component meaning or visual geometry.
- Saved specs must not silently change appearance when defaults or style definitions evolve; use explicit migrations or preserve resolved output.

## 8. Component composition

Component definitions declare required attachment slots, provided anchors, compatible body/pose profiles, bounds, mirror permission, and ordering relationships. The composer resolves draw order deterministically.

Missing anchors, incompatible combinations, and ordering cycles are actionable errors. A default chibi draw-order profile may provide sensible conventions, but ordering is not hard-coded as a universal rule for all future asset families.

The approved Wayfinder now has an initial fixed component registry and composer in `src/engine/character/composition.ts`. The six registered parts declare slots, required parts, required/provided semantic anchors, optional incompatibilities, and mirror policy metadata. Validation reports unknown or duplicate selections, duplicate slots/providers, missing parts/anchors, explicit incompatibilities, and dependency cycles as typed issues. Composition resolves required-part dependencies deterministically and sorts the resulting renderer-neutral nodes by their existing numeric `layer.order`.

A translation-only helper, `attachSceneNodesAtAnchor()`, is implemented and tested. Registered parts may declare local `anchorPositions` plus an `attachment` source/target pair; the composer resolves the target point from the dependency-ordered anchor map and uses the helper to transform root nodes, preserving existing transforms and leaving source geometry untouched. The six fixed Wayfinder parts continue to use the shared reference coordinate frame, so their fixture remains unchanged. Rotation/scale-aware attachment, local component bounds, body/pose profiles, and semantic occlusion constraints remain future composition work. See [CHARACTER_CONSTRUCTION_SPEC.md](CHARACTER_CONSTRUCTION_SPEC.md) for the current contract and remaining acceptance criteria.

## 9. Coordinate and scene conventions

- Use logical coordinates independent of output pixels.
- Keep geometry in local component coordinates where practical.
- Use explicit transforms for translate, scale, rotate, and mirror.
- Track bounds for clipping and export framing.
- Keep layer ordering and semantic labels explicit.
- Add scene primitives only when a real first-slice asset requires them.

## 10. Rendering contract

The scene graph is the sole source of visual geometry. Renderers centralize stroke, fill, gradient, clipping, opacity, shadow, highlight, and output framing behavior.

Renderer capabilities must be explicit. Unsupported effects return a typed error or a documented fallback; they must not silently disappear. Generation is independent of output dimensions. Width, height, fit, padding, background, and pixel ratio belong to render/export options.

## 11. Testing strategy

- Unit tests for PRNG repeatability and stream independence
- Schema validation and migration tests
- Geometry, transforms, and bounds tests
- Component compatibility, anchor-provider, deterministic dependency-order and ordering-cycle tests
- Translation-based anchor attachment, transform composition and group-root inheritance tests
- Stable SVG serialization and output-bound tests
- Browser raster export tests at multiple dimensions
- Fixed visual fixtures reviewed at thumbnail, normal UI, and enlarged sizes

Automated image diffs flag visual changes; human review decides whether the change improves the art.

## 12. First vertical slice

1. Scaffold strict TypeScript, Vite, React playground, and Vitest.
2. Implement core geometry and the minimal scene graph.
3. Build one hand-authored hero character and art-direct it before modular expansion.
4. Separate its parts into registered component definitions with anchors and compatibility constraints.
5. Add versioned CharacterSpec, ResolvedCharacter, and deterministic resolution.
6. Produce stable SVG and browser PNG output from the same scene.
7. Add the playground, fixed fixtures, export, and CI checks.

## 13. Deferred decisions

The following are intentionally left for implementation-time selection: package manager, exact browser screenshot runner, optional Node raster backend, and target browser support matrix. Choose only what the first slice requires; record the choice in the repository when made.
