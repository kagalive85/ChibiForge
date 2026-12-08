# ChibiForge Roadmap

**Status:** Rendering foundation complete; Wayfinder art direction approved; reusable character construction underway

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

**Progress:** Core geometry, renderer-neutral scene graph, style tokens, and deterministic SVG serialization are implemented and tested.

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
- [x] Human art-direction approval at all three sizes

## Phase 2 — Chibi character vertical slice

**Progress:** The Wayfinder visual direction is approved. A semantic anchor registry and expression-driven face builder are implemented and tested. The head, fixed hairstyle, body, outfit and anchored satchel are extracted as reusable layers. The studio now exposes live expression controls. The fixed six-part Wayfinder registry, compatibility validator and deterministic composer are implemented. Registered local-space parts can now opt into translation attachment through anchor metadata; the approved Wayfinder fixture remains untransformed. Rotation/scale, part bounds and full occlusion rules remain.

- [x] First hand-authored Wayfinder hero character
- [x] Visual approval at thumbnail, normal UI, and enlarged sizes
- [x] Initial semantic body, head, face, limb, and accessory anchors
- [x] Extract the reusable head silhouette and ear foundation
- [x] Extract the reusable body foundation
- [x] Extract face features and implement seven expression presets
- [x] Generate and internally review the seven-expression reference sheet
- [ ] Obtain owner visual sign-off on the expression sheet
- [x] Extract the approved Wayfinder hairstyle into a reusable layer
- [ ] Expand modular hair components and compatible silhouettes
- [x] Extract the fixed satchel accessory layer
- [x] Extract outfit, limb, and footwear layers
- [x] Implement initial fixed Wayfinder slot/anchor/compatibility validation and deterministic dependency ordering
- [x] Implement and test translation-only local anchor attachment
- [x] Integrate optional local-anchor translation into registered parts
- [ ] Add scale/rotation, bounds, body/pose profiles and semantic occlusion rules
- [ ] Add deterministic seeded variation after extracted parts pass visual review
- [ ] Produce a character reference sheet at multiple sizes
- [x] Add live expression selector with selected-expression SVG/PNG export
- [ ] Add remaining playground controls, comparison, and export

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

A phase is not complete because its checklist is mostly implemented. It is complete when its acceptance criteria, tests, examples, and visual review are satisfied. See [IMPLEMENTATION_BLUEPRINT.md](IMPLEMENTATION_BLUEPRINT.md), [ARCHITECTURE_REVIEW.md](ARCHITECTURE_REVIEW.md), [IMPLEMENTATION_TASKS.md](IMPLEMENTATION_TASKS.md), and [CHARACTER_CONSTRUCTION_SPEC.md](CHARACTER_CONSTRUCTION_SPEC.md) for the first-slice contracts, decisions, and task sequence.
