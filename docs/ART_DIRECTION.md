# ChibiForge Art Direction

**Status:** Initial visual baseline  
**Reference basis:** The supplied chibi character lineup, isometric room, weapon icons, and potion icons.

## 1. Target impression

Friendly, expressive, tactile, polished, and immediately readable. The style should feel deliberately illustrated rather than like generic geometric clip-art.

The supplied character examples establish the strongest initial reference: oversized heads, compact bodies, large expressive eyes, thick dark outlines, rounded forms, warm skin tones, pastel clothing, and small distinguishing accessories.

The item examples establish a complementary icon language: clear silhouettes, restrained internal detail, material cues, subtle highlights, and rarity treatments that do not obscure the underlying object.

The room example demonstrates that the same visual grammar can extend into a small isometric environment.

## 2. Visual grammar

### Silhouette and proportions
- Characters use an intentionally exaggerated head-to-body ratio.
- Limbs and hands remain simple and readable.
- Hair, ears, hats, and accessories create recognisable outer silhouettes.
- Avoid tangencies and crowded overlaps around the face.

### Linework
- Use a dark, slightly warm outline rather than pure black as the default.
- Keep stroke hierarchy intentional: outer contours strongest, internal construction lighter.
- Use rounded joins and caps where they support the friendly style.
- Stroke widths should scale predictably with output size.

### Colour
- Use authored palettes with named semantic roles: outline, skin, hair, primary cloth, secondary cloth, accent, shadow, highlight.
- Prefer harmonious, limited palettes.
- Reserve high-saturation accents for focal details.
- Rarity colours belong primarily to item frames and controlled accents, not indiscriminate recolouring of the item itself.

### Shading and finish
- Use restrained gradients, soft cast shadows, small specular highlights, and occasional sparkle accents.
- Preserve flat-colour readability.
- Avoid noisy texture, excessive bloom, and gradients that muddy the silhouette.

### Faces and expression
- Eyes are a primary identity feature and must remain legible at target sizes.
- Expression should be built from reusable features: eye shape, pupil direction, brows, mouth, blush, and optional marks.
- Expression changes must not distort the underlying character identity.

## 3. Component system

Character parts should be independently parameterised but constrained by shared proportion and attachment rules.

Candidate component families:
- Head and face base
- Hair back, fringe, side locks, and hair accessories
- Ears and optional fantasy features
- Eyes, brows, nose, mouth, blush, and facial marks
- Torso and outfit layers
- Upper/lower arms and hands
- Legs and footwear
- Held objects and wearable accessories

Components must declare attachment anchors, draw order constraints, compatible variants, and bounds where needed.

## 4. Item icon language

Items should read from their silhouette first. Their construction should support:
- Distinct object profiles
- Material-specific palettes
- A small number of meaningful internal details
- Consistent outline and highlight rules
- Optional rarity frames, glints, or corner treatments
- Separate icon artwork and presentation frame layers

## 5. Environment language

The isometric room reference suggests a modular environment approach:
- A consistent isometric projection and grid
- Separate floor, wall, trim, furniture, and decoration layers
- Clear occlusion ordering
- Reusable tiles and props
- Ambient particles and lighting as optional scene overlays

Environment rendering is a later milestone; the initial architecture should not hardwire the character renderer to a single projection.

## 6. Visual validation

Maintain a curated reference sheet containing:
- Character silhouettes at multiple sizes
- Expression comparisons
- Hair and outfit combinations
- Item icons with and without rarity frames
- Light and dark palette tests
- Crowded composition and overlap tests

A visual change should be reviewed against this sheet before being accepted as a style improvement.
