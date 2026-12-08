# Wayfinder Visual Review

**Review state:** Wayfinder owner-approved; extracted fixture parity verified; expression variants awaiting owner review  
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


## Component extraction parity

The reusable head, hair, body, outfit and satchel layers were extracted without changing the approved fixture. A byte-for-byte SHA-256 comparison of the pre-extraction CI SVG and the current CI SVG produced the same digest: `a23a89982013f497040f954230bf58deb096997266409b5e2508491007698e6e`. This confirms the fixed Wayfinder render remains unchanged after the modular extraction.

## Expression reference pass

The seven-expression SVG gallery is generated in CI. Internal review confirmed that the refined profiles now separate the open delighted smile, round surprised mouth, downward angry grimace and sad frown. The non-default variants bring their brow strokes forward for readability; the approved `happy` profile retains its original brow layer order. The expression set remains pending owner visual sign-off.

## Preservation rule

The Wayfinder remains the fixed visual reference. Reusable extraction should preserve its current appearance. Any intentional redesign or style change requires a separate visual review; do not silently alter the approved baseline.

## Remaining validation

The browser Canvas PNG export remains subject to cross-browser validation. The review image used for this inspection was rasterized from the CI SVG fixture. This technical validation does not block the approved art direction or semantic anchor extraction.

See [CHARACTER_CONSTRUCTION_SPEC.md](CHARACTER_CONSTRUCTION_SPEC.md) for the first construction contract and anchor registry.
