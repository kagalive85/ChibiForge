# ChibiForge Architecture

**Status:** Proposed architecture for review  
**Implementation:** Not started

## 1. Architectural objective

Keep asset definitions independent from rendering technology. A character should be describable as structured data, converted into a scene representation, and rendered by one or more backends.

## 2. Proposed pipeline

```text
Asset Specification
       |
       v
Schema Validation + Defaults
       |
       v
Procedural Resolver
(seed, constraints, component choices)
       |
       v
Geometry / Scene Graph
(paths, shapes, transforms, layers, styles)
       |
       +------> SVG Renderer ------> SVG
       |
       +------> Canvas Renderer ---> PNG / Canvas
       |
       +------> Future GPU Backend -> realtime effects
```

The scene graph is the boundary between asset generation and output backends. Generators should not write directly to browser DOM or Canvas APIs.

## 3. Technology proposal

### TypeScript
Use TypeScript for public types, configuration schemas, deterministic generation, and renderer interfaces.

### SVG as the first canonical output
SVG is a strong first backend because it supports scalable paths, fills, strokes, gradients, clipping, and easy inspection. It also suits the outlined vector language in the references.

### Canvas as a raster/export backend
Canvas can provide efficient raster output, compositing, and later animation support. It should consume the same scene representation rather than maintain a separate asset-generation implementation.

### WebGL / WebGPU
Do not introduce GPU rendering in the first milestone. Add it only when profiling or a concrete effect requirement demonstrates a meaningful benefit.

### Playground
A browser playground should expose configuration controls, seeded variation, side-by-side comparisons, zoom, and export. It is a development and art-direction tool, not a prerequisite for the core package to work.

These are proposed choices for the first implementation blueprint, not irreversible commitments.

## 4. Conceptual package boundaries

- **core:** shared types, units, transforms, bounds, deterministic utilities
- **schema:** versioned asset specifications and validation
- **style:** palettes, stroke tokens, shading tokens, style profiles
- **scene:** scene graph nodes, layers, groups, paths, shapes
- **generators:** procedural asset-family builders
- **render-svg:** SVG backend
- **render-canvas:** raster backend
- **export:** serialisation and image export adapters
- **playground:** interactive browser inspection application

A monorepo may be appropriate, but package boundaries should remain lightweight until implementation validates the need for separate published packages.

## 5. Determinism and configuration

Every generator should accept:
- A versioned asset specification
- An optional seed
- Explicit overrides
- A style profile

The same schema version, configuration, seed, and engine version should produce equivalent scene output. Random choices must use a local seeded generator, never ambient global randomness.

Saved assets should include a schema version. Migrations must be explicit and testable.

## 6. Geometry and coordinate conventions

- Use a documented logical coordinate system independent of output pixels.
- Keep geometry in local component coordinates where practical.
- Use transforms for positioning, scaling, rotation, and mirroring.
- Define attachment anchors for modular parts.
- Track bounds for clipping, hit testing, and export framing.
- Make layer ordering explicit and deterministic.

## 7. Rendering quality

The renderer should centralise:
- Stroke alignment and scaling
- Line caps and joins
- Fill and gradient definitions
- Clipping and masking
- Opacity and blend/compositing policy
- Shadows and highlights
- Output dimensions and viewBox framing

Do not allow each generator to invent its own rendering conventions.

## 8. Testing strategy

- Unit tests for deterministic utilities and geometry helpers
- Schema validation tests and migration tests
- Generator tests for valid combinations and bounds
- Renderer tests for stable SVG structure
- Raster snapshot tests at agreed target sizes
- Visual regression sheets reviewed by a human

Snapshot tests should detect unintended changes, not prohibit deliberate art improvements.

## 9. First vertical slice

The first implementation should prove:
1. A versioned character specification can be loaded.
2. A seeded generator resolves a valid character.
3. The character becomes a layered scene graph.
4. SVG output is produced without browser-specific dependencies in the core.
5. Raster export works at more than one size.
6. A playground can change a few meaningful parameters and compare results.
7. Repeating the same input reproduces the same output.

## 10. Open technical questions

The implementation blueprint should settle:
- Build tool and package manager
- Schema validation library or handwritten validators
- Whether SVG strings or a typed scene graph are the first public intermediate representation
- Browser and Node compatibility targets
- Raster export approach
- Font and text handling policy
- Test and visual-regression tooling
