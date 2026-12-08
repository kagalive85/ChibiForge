# Wayfinder Visual Review

**Review state:** Owner-approved visual direction; construction extraction underway  
**Approval:** The project owner approved the rendered Wayfinder review as exactly the intended visual direction.  
**Fixture:** `npm run export:wayfinder` → `artifacts/wayfinder.svg`  
**Source:** `src/engine/character/hero.ts`  
**Style:** `chibi-classic` v1

## Rendered fixture

The committed scene produces a deterministic SVG with intrinsic dimensions of approximately 616.83 × 840 and a logical viewBox of 222.5 × 303. The CI workflow publishes the generated SVG as the `wayfinder-svg-fixture` artifact.

The review sheet compares the same scene at three display heights:

- **Thumbnail:** 88 px
- **UI size:** 190 px
- **Detail:** 345 px

## Approved visual direction

The owner approved this character and direction. Preserve the following qualities as the baseline for the first reusable character family:

- Distinct, friendly full-body chibi silhouette with an oversized head.
- Expressive, readable eyes and a gentle face.
- Strong, deliberate outline hierarchy.
- Rich but restrained warm/cool palette.
- Layered clothing and accessories that reward closer inspection.
- Clean vector geometry and readable details at thumbnail, UI and detail sizes.

## Preliminary technical observations

- The full-body silhouette remains distinct at all three review sizes.
- The hair silhouette, cloak, scarf, boots, and satchel read as one coherent adventurer.
- Fine accents such as the hair pin, satchel button, and garment seams are primarily detail-scale features, as expected.
- All authored scene colors are drawn from the versioned semantic style palette; the hero fixture contains no standalone color literals.
- The generated art is vector geometry, not an embedded raster illustration.

## Preservation rule

The Wayfinder remains the fixed visual reference. Reusable extraction should preserve its current appearance. Any intentional redesign or style change requires a separate visual review; do not silently alter the approved baseline.

## Remaining validation

The browser Canvas PNG export remains subject to cross-browser validation. The review image used for this inspection was rasterized from the CI SVG fixture. This technical validation does not block the approved art direction or semantic anchor extraction.

See [CHARACTER_CONSTRUCTION_SPEC.md](CHARACTER_CONSTRUCTION_SPEC.md) for the first construction contract and anchor registry.
