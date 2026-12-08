# ChibiForge

**A procedural 2D art engine for expressive, game-ready illustrated assets.**

ChibiForge is a reusable, code-first rendering and asset-generation toolkit. Its initial visual target is the charming, outlined chibi style demonstrated in the project's reference material: expressive characters, warm palettes, readable silhouettes, polished item icons, and small illustrated environments.

The goal is not to replace every art discipline with arbitrary geometry. The goal is to make a coherent visual production system whose assets are authored, assembled, rendered, animated, and exported through code.

## Project status

**Phase:** Architecture review complete; implementation design refinement  
**Implementation status:** Not started  
**Current milestone:** Incorporate review resolutions and prepare implementation task breakdown.

## Design principles

1. **Art direction before asset volume.** Establish a recognisable visual language before generating large libraries.
2. **Controlled proceduralism.** Variation must be intentional, bounded, and style-consistent—not random noise.
3. **Composable assets.** Characters and objects are assembled from reusable, parameterised parts.
4. **Deterministic output.** A seed and configuration must reproduce the same asset.
5. **Resolution independence.** Prefer vector/path-based construction and render to requested output sizes.
6. **Readable at game scale.** Silhouette, contrast, and feature hierarchy matter more than micro-detail.
7. **Engine independence.** Core generation should not depend on any one game or runtime.
8. **Visual quality is testable.** Maintain reference renders and regression checks alongside code.

## Initial scope

- Rendering primitives and a consistent stroke/fill system
- Palette, shape, outline, shading, and highlight tokens
- Layered chibi character construction
- Facial expressions and modular appearance components
- A deterministic character configuration format
- Static rendering and PNG/SVG export
- A browser-based visual playground for inspecting outputs

Later domains include creatures, equipment, consumables, props, environments, and animation.

## Technology direction

The first slice uses TypeScript, Vite, React for the playground, a renderer-neutral typed scene graph, SVG serialization, a separate browser Canvas adapter for PNG export, Zod for boundary validation, and Vitest for tests. The engine core remains independent of React and browser APIs. GPU backends and separately published packages are deferred.

## Documentation

- [Engine charter](docs/ENGINE_CHARTER.md)
- [Art direction](docs/ART_DIRECTION.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Architecture review and decision log](docs/ARCHITECTURE_REVIEW.md)
- [Implementation blueprint](docs/IMPLEMENTATION_BLUEPRINT.md)
- [Roadmap](docs/ROADMAP.md)

## Non-goals for the first milestone

- A full game engine
- Physics, gameplay, or world simulation
- A general-purpose 3D renderer
- Unbounded random character generation
- A large asset catalogue before the style is validated

## Development philosophy

Build one excellent, inspectable vertical slice. Validate its look at multiple sizes, make the generation deterministic, and only then expand the component library.