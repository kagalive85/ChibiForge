# ChibiForge

**A procedural 2D art engine for expressive, game-ready illustrated assets.**

ChibiForge is a reusable, code-first rendering and asset-generation toolkit. Its initial visual target is the charming, outlined chibi style demonstrated in the project's reference material: expressive characters, warm palettes, readable silhouettes, polished item icons, and small illustrated environments.

The goal is not to replace every art discipline with arbitrary geometry. The goal is to make a coherent visual production system whose assets are authored, assembled, rendered, animated, and exported through code.

## Project status

**Phase:** Design foundation  
**Implementation status:** Not started  
**Current milestone:** Approve the architecture and prove the visual style with a small character-rendering vertical slice.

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

## Proposed technology direction

Start with TypeScript and SVG as the canonical vector scene representation, with Canvas as an optional raster/compositing backend. Keep the renderer behind stable interfaces so additional backends—including WebGL/WebGPU where justified—can be introduced without rewriting asset definitions.

This is a design direction, not a final implementation lock. See [Architecture](docs/ARCHITECTURE.md).

## Documentation

- [Engine charter](docs/ENGINE_CHARTER.md)
- [Art direction](docs/ART_DIRECTION.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)

## Non-goals for the first milestone

- A full game engine
- Physics, gameplay, or world simulation
- A general-purpose 3D renderer
- Unbounded random character generation
- A large asset catalogue before the style is validated

## Development philosophy

Build one excellent, inspectable vertical slice. Validate its look at multiple sizes, make the generation deterministic, and only then expand the component library.
