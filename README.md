# ChibiForge

**A procedural 2D art engine for expressive, game-ready illustrated assets.**

ChibiForge is a reusable, code-first rendering and asset-generation toolkit. Its initial visual target is the charming, outlined chibi style demonstrated in the project's reference material: expressive characters, warm palettes, readable silhouettes, polished item icons, and small illustrated environments.

The goal is not to replace every art discipline with arbitrary geometry. The goal is to make a coherent visual production system whose assets are authored, assembled, rendered, animated, and exported through code.

## Project status

**Phase:** First reusable chibi character vertical slice underway  
**Implementation status:** Engine core, approved Wayfinder visual fixture, reusable head/hair/body/outfit/accessory layers, seven-profile expression builder, live studio selector, fixed-part compatibility/composition system, and translation-only anchor attachment helper implemented  
**Current milestone:** Integrate local anchor positions into component definitions, then add bounds/pose/occlusion constraints before curated variation

## Development setup

**Requirements:** Node.js 22.12 or newer and npm.

```bash
npm install
npm run dev
```

Format the source once after checkout or after editing, then run the quality checks:

```bash
npm run format
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npm run export:wayfinder
npm run export:expressions
```

The repository contains the initial application shell, committed npm lockfile, renderer-neutral geometry and scene graph, validated `chibi-classic` style profile, deterministic SVG renderer, and the first hand-authored Wayfinder character. The studio renders the character live, offers thumbnail/UI/detail inspection scales, and exports the generated SVG and high-density PNG through a separate browser adapter. The character API also exposes semantic Wayfinder anchors and reusable head, hair, body, outfit and satchel layers. The studio can switch among seven face expressions and export the selected expression as SVG or PNG. CI exports each expression as a separate SVG fixture for review. Scene serialization rejects invalid layer metadata, malformed clipping rectangles, unsupported path starts, and non-finite geometry. The fixed Wayfinder SVG remains byte-identical to the original approved export. The latest complete verification run (#286) passed formatting, lint, typecheck, unit tests, production build, and both SVG fixture exports; the temporary formatting snapshot step used for that run has since been removed, and strict CI is being rechecked. The approved Wayfinder SVG remains byte-identical to the pre-extraction fixture.

## Design principles

1. **Art direction before asset volume.** Establish a recognisable visual language before generating large libraries.
2. **Controlled proceduralism.** Variation must be intentional, bounded, and style-consistent—not random noise.
3. **Composable assets.** Characters and objects are assembled from reusable, parameterised parts.
4. **Deterministic output.** A seed and configuration must reproduce the same asset.
5. **Resolution independence.** Prefer vector/path-based construction and render to requested output sizes.
6. **Readable at game scale.** Silhouette, contrast, and feature hierarchy matter more than micro-detail.
7. **Engine independence.** Core generation should not depend on any one game or runtime.
8. **Visual quality is testable.** Maintain reference renders and regression checks alongside code.

## Technology direction

The current slice uses TypeScript, Vite, React for the playground, a renderer-neutral typed scene graph, deterministic SVG serialization, a separate browser Canvas adapter for PNG export, and Vitest. Zod is reserved for validation at future external character-specification boundaries. Core generation remains independent of React and browser APIs. GPU backends and separately published packages are deferred.

## Documentation

- [Engine charter](docs/ENGINE_CHARTER.md)
- [Art direction](docs/ART_DIRECTION.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Architecture review and decision log](docs/ARCHITECTURE_REVIEW.md)
- [Engine usage and current API](docs/ENGINE_USAGE.md)
- [Wayfinder visual review](docs/VISUAL_REVIEW.md)
- [Character construction specification](docs/CHARACTER_CONSTRUCTION_SPEC.md)
- [Expression fixture export](scripts/export-expressions.mjs)
- [Implementation blueprint](docs/IMPLEMENTATION_BLUEPRINT.md)
- [Implementation task breakdown](docs/IMPLEMENTATION_TASKS.md)
- [Roadmap](docs/ROADMAP.md)

## Non-goals for the first milestone

- A full game engine
- Physics, gameplay, or world simulation
- A general-purpose 3D renderer
- Unbounded random character generation
- A large asset catalogue before the style is validated

## Development philosophy

Build one excellent, inspectable vertical slice. Validate its look at multiple sizes, make the generation deterministic, and only then expand the component library.
