# ChibiForge Roadmap

**Status:** Rendering foundation complete; Wayfinder preview and exports implemented; preliminary visual QA complete, human approval pending

## Phase 0 — Design foundation
- [x] Establish project vision and boundaries
- [x] Record initial art direction from supplied references
- [x] Propose rendering pipeline and module boundaries
- [x] Produce detailed implementation blueprint
- [x] Complete independent architecture review
- [x] Resolve engine/browser boundary, data stages, seed ownership, and renderer contracts
- [x] Produce dependency-ordered implementation task breakdown
- [x] Final consistency review and Implementation Green (design approval; implementation not started)

## Phase 1 — Rendering foundation

**Progress:** Core geometry, renderer-neutral scene graph, style tokens, and deterministic SVG serialization are implemented and tested. Slice C is now underway.

**Progress note:** Slice A and Slice B are complete. The Wayfinder character is authored in code, rendered through the shared SVG engine, and displayed in the browser studio with thumbnail, UI, and detail inspection scales plus SVG and 2× PNG export. Preliminary internal visual QA is documented; human art approval and reusable character-part extraction remain.
- [x] TypeScript project scaffold and development scripts
- [x] Core coordinate, transform, bounds, and numeric serialization utilities
- [x] Renderer-neutral scene graph, bounds, deterministic layer ordering, and traversal
- [x] Shared style tokens and initial chibi-classic profile; hero colors use semantic palette roles
- [x] Deterministic SVG renderer with strict scene validation
- [x] Initial browser Canvas adapter for 2× PNG export
- [ ] Cross-browser raster export review and output tests
- [x] Core geometry, scene, style, SVG renderer, and engine-boundary unit tests
- [x] Fixed Wayfinder scene fixture and deterministic SVG output tests
- [x] Reproducible SVG export command and CI artifact
- [x] Studio inspection controls for thumbnail, normal UI, and enlarged sizes
- [x] Preliminary internal visual QA at all three sizes
- [ ] Human art review and approval at all three sizes

## Phase 2 — Chibi character vertical slice
- [x] First hand-authored Wayfinder hero character
- [ ] Visual approval at thumbnail, normal UI, and enlarged sizes
- [ ] Body, head, and attachment anchors
- [ ] Face feature and expression system
- [ ] Modular hair components
- [ ] Outfit, limbs, and accessory layers
- [ ] Explicit occlusion and compatibility rules
- [ ] Deterministic seeded variation
- [ ] Character reference sheet at multiple sizes
- [ ] Playground controls, comparison, and export

## Phase 3 — Asset family expansion
- [ ] Weapons and equipment
- [ ] Potions and consumables
- [ ] Materials and collectibles
- [ ] Creatures and monsters
- [ ] Furniture and props

## Phase 4 — Scene and motion
- [ ] Isometric room composition
- [ ] Scene occlusion and projection helpers
- [ ] Character idle animation
- [ ] Expression and pose transitions
- [ ] Particle and effect primitives

## Phase 5 — Reuse and distribution
- [ ] Stable public API
- [ ] Asset serialization and schema migration
- [ ] Documentation and examples
- [ ] Package/build distribution strategy
- [ ] Performance profiling and optimization

## Milestone exit rule

A phase is not complete because its checklist is mostly implemented. It is complete when its acceptance criteria, tests, examples, and visual review are satisfied. See [IMPLEMENTATION_BLUEPRINT.md](IMPLEMENTATION_BLUEPRINT.md), [ARCHITECTURE_REVIEW.md](ARCHITECTURE_REVIEW.md), and [IMPLEMENTATION_TASKS.md](IMPLEMENTATION_TASKS.md) for the first-slice contracts, decisions, and task sequence.