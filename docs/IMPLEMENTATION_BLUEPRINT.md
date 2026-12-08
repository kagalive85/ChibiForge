# ChibiForge Implementation Blueprint

**Status:** Implementation Green — approved to begin  
**Version:** 0.1  
**Scope:** First production-quality vertical slice — deterministic chibi character rendering  
**Implementation status:** Not started; approval authorizes Slice A only

---

## 1. Executive decision

ChibiForge will be a standalone, code-first 2D illustration engine. It will describe assets as versioned data, resolve procedural choices under explicit art-direction constraints, build a renderer-neutral scene graph, and render that graph through interchangeable output backends.

The first implementation must prove one thing exceptionally well: **a beautiful, reproducible, configurable chibi character can be generated and exported at multiple sizes without relying on pre-painted character images.**

The engine will not begin as a general-purpose game engine, a 3D renderer, or a large random asset generator.

## 2. Locked first-slice decisions

The following are the recommended implementation decisions for the first slice:

| Area | Decision |
|---|---|
| Language | TypeScript, strict mode |
| Repository shape | Single repository, initially one application plus focused internal modules |
| Build/dev tooling | Vite |
| Playground UI | React + TypeScript |
| Core visual representation | Typed, renderer-neutral scene graph |
| First renderer | SVG |
| Raster output | Browser Canvas export from the same resolved scene |
| Schema validation | Zod at external data boundaries |
| Tests | Vitest |
| Visual regression | Curated deterministic render fixtures and browser screenshots |
| Randomness | Explicit seeded PRNG; no ambient Math.random() in generation |
| GPU backend | Deferred until profiling or a concrete effect requires it |
| 3D | Out of scope |

These choices minimize early complexity while preserving a path to additional renderers. The engine core and generator modules must not import React, Vite, or browser UI modules.

## 3. Product goals and non-goals

### Goals
1. Generate stylized chibi characters from typed, serialisable specifications.
2. Keep output visually consistent through shared style tokens and authored compatibility rules.
3. Support controlled variation in face, hair, clothing, palette, and accessories.
4. Reproduce a render from the same specification, seed, and engine/schema version.
5. Render at multiple sizes without changing the underlying asset definition.
6. Export SVG and PNG.
7. Provide a playground for changing parameters, comparing variants, inspecting layers, and exporting assets.
8. Keep public APIs suitable for reuse by unrelated games.

### Non-goals for the first slice
- Complete character animation or skeletal rigging
- A general-purpose 2D scene editor
- Creature, building, room, or environment generators
- Physics, gameplay, or world simulation
- GPU rendering
- Unbounded text-to-image generation
- User-authored arbitrary scripts as asset definitions

## 4. Visual acceptance target

The initial style is based on the supplied reference set: cute illustrated chibi characters, weapon and potion icons, and an isometric room. The first slice focuses on the character reference.

### Character language
- Oversized head and compact body, with intentionally exaggerated proportions
- Rounded, friendly shape language
- Large expressive eyes and clear facial features
- Readable hairstyle and accessory silhouettes
- Dark, slightly warm outlines; strongest on the outer contour
- Controlled flat fills with restrained gradients, highlights, and shadows
- Harmonious authored palettes with limited high-saturation accents
- Distinct identity at the intended game display size

### Quality rules
- Silhouette must read before interior detail.
- Face must remain the focal point.
- No accidental tangencies, doubled outlines, or unexplained gaps between parts.
- Hair, clothing, and accessories must occlude body parts intentionally.
- Internal line weight must not compete with the outer contour.
- Highlights and shadows must reinforce form rather than muddy flat-colour readability.
- Detail must be tuned for the output size; tiny features should simplify or disappear gracefully.

A curated visual reference sheet is a release artifact for the vertical slice, not an optional marketing image.

## 5. Architecture

### 5.1 Pipeline

```text
Versioned Character Specification
               |
               v
        Schema Validation
               |
               v
      Defaults + Normalisation
               |
               v
       Seeded Variant Resolver
   (constraints, choices, palette)
               |
               v
        Character Composer
   (anchors, parts, occlusion)
               |
               v
       Renderer-neutral Scene
               |
        +------+------
        |             |
        v             v
     SVG Renderer   Canvas Rasterizer
        |             |
        v             v
       SVG          PNG / ImageData
```

The playground calls public engine APIs. It must not contain character geometry rules itself. Browser-only rasterization and download behavior belongs to `adapters/browser`, not the platform-neutral engine.

### 5.2 Module boundaries

Keep modules conceptually separate from day one; use a simple source layout until actual package publishing needs justify a monorepo.

- `core`: IDs, numeric helpers, transforms, bounds, seeded PRNG
- `schema`: versioned asset data schemas, defaults, validation
- `style`: palettes, stroke tokens, shading tokens, style profiles
- `scene`: typed scene nodes, groups, paths, shapes, layers, transforms
- `generators`: variant resolution and family-level generation contracts
- `character`: character specification, parts, anchors, compatibility and composition
- `render-svg`: deterministic SVG serialization
- `adapters/browser`: Canvas rasterization, PNG export, and browser downloads
- `playground`: React inspection and authoring UI
- `fixtures`: curated examples and reference configurations

Do not create empty packages for future domains. Keep future item, creature, environment, and animation systems as extension points, not scaffolding without behavior.

### 5.3 Dependency direction

```text
playground ---> public engine API
                    |
            +-------+---------+
            |                 |
        character          renderers
            |                 |
       generators           scene
            |                 |
         schema             core
            |
           style
```

The exact graph may be refined during implementation, but core must remain UI-free and renderers must consume scene data rather than know character-specific rules.

## 6. Core data contracts

Use explicit public types. The examples below are conceptual contracts; implementation may refine field names while preserving semantics.

### 6.1 Character specification

```ts
type CharacterSpec = {
  schemaVersion: 1;
  id: string;
  styleId: string;
  body: {
    bodyType: "compact" | "rounded" | "slim";
    skinTone: string; // registered semantic token ID
    heightProfile: "short" | "standard";
  };
  face: {
    eyeStyle: string; // registered component ID
    eyeColor: string; // palette token or validated override
    expression: string; // registered expression ID
    freckles?: boolean;
    blush?: boolean;
  };
  hair: {
    style: string; // registered component ID
    primaryColor: string;
    secondaryColor?: string;
    accessory?: string; // registered component ID
  };
  outfit: {
    style: string; // registered component ID
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
  };
  accessories: string[]; // registered component IDs
  pose: "front" | "threeQuarter";
};
```

Rules:
- A spec records authored intent and explicit overrides; it does not contain a random seed or hidden random state.
- All saved specs carry a schema version.
- Component and expression values are stable registered IDs, not display labels.
- Colours reference semantic palette/style tokens where possible; explicit overrides are validated and normalized.
- Optional omissions receive documented defaults during normalization.
- A fully specified or previously resolved character must not silently change appearance because a global default changes.
- Save a `ResolvedCharacter` when an exact procedural result must be frozen and reproduced.

### 6.2 Generation request

```ts
type GenerationRequest = {
  seed: number;
  variation?: {
    enabled: boolean;
    categories?: Array<"hair" | "outfit" | "accessory" | "expression">;
  };
};
```

The request owns the root seed. Generation is a pure operation over the validated CharacterSpec, this request, and the explicitly versioned component/style registries. Output dimensions and framing are not generation inputs; they belong to renderer/export options.

### 6.3 Scene graph

The first scene graph only needs the primitives required by the character renderer:
- Group: child nodes, transform, opacity, optional clip
- Path: path data, fill, stroke, stroke width, line cap, line join
- Ellipse: centre and radii, fill, stroke
- Rounded rectangle: bounds and corner radius, fill, stroke
- Gradient: named stops and coordinates
- Transform: translate, scale, rotate, and mirror
- Layer metadata: stable order and semantic label

Do not create a broad SVG DOM clone. Add primitives only when a real asset needs them.

### 6.4 Public engine API

Initial platform-neutral target:

```ts
validateCharacterSpec(input: unknown): CharacterSpec;
normaliseCharacterSpec(spec: CharacterSpec): CharacterSpec;
resolveCharacter(spec: CharacterSpec, request: GenerationRequest): ResolvedCharacter;
composeCharacter(resolved: ResolvedCharacter): CharacterScene;
renderCharacterSvg(scene: CharacterScene, options?: SvgRenderOptions): string;
```

Browser rasterization and download helpers are exposed by a separate browser adapter, not the core API. For example, the browser adapter may convert the shared scene/SVG representation to a PNG Blob. The core API must not import browser APIs or return browser-only types.

The public API returns actionable typed errors for invalid specifications, unknown component IDs, impossible combinations, and unsupported renderer options. Avoid silent fallback to unrelated assets.

## 7. Determinism and seeded variation

Determinism is a core feature, not a later optimisation.
- Implement a small documented seeded PRNG in `core`.
- Pass random state explicitly to every generator that needs it.
- Never call global `Math.random()` in generation code.
- Derive independent category streams from the root seed so adding a new accessory choice does not unexpectedly reshuffle hair and clothing.
- Sort collections wherever order can affect output.
- Ensure stable scene node ordering and stable SVG attribute serialization.
- Record engine version and schema version in exported metadata where applicable.

Test that identical inputs produce byte-stable SVG output. If exact byte stability is impossible for a specific browser raster path, test stable scene output and image similarity separately.

## 8. Character construction system

### 8.1 Required component families
First slice:
- Base body and neck
- Head and ears
- Hair back, side locks, and fringe
- Eyes, pupils, brows, mouth, blush, optional freckles
- Torso/outfit
- Arms and hands
- Legs and footwear
- One held prop or wearable accessory slot

### 8.2 Anchors and attachment
Every attachable part should declare local anchors such as:
- head top / hair origin
- left and right ear
- neck
- shoulder left and right
- hand left and right
- waist
- foot left and right

Part definitions should also declare allowed pose and body profiles, draw-order constraints, local bounds, mirror permission, and compatible attachment slots.

### 8.3 Occlusion and draw order
Do not rely on the order in which components happen to be generated. Compose layers through explicit semantic ordering, for example:
1. Rear accessories
2. Rear hair
3. Legs and footwear
4. Body and torso clothing
5. Arms behind torso
6. Neck and head base
7. Face features
8. Front hair and fringe
9. Front arms and held props
10. Foreground accessories and highlights

The actual order may vary by pose and component metadata. The composer must resolve it deterministically and report contradictory constraints rather than guessing.

### 8.4 Expression system
Expressions should reuse stable face geometry and change controlled feature parameters: eye shape and openness, pupil direction, brow angle, mouth curve/open state, and optional blush or expression marks.

Initial expression presets: neutral, happy, delighted, sad, angry, surprised, sleepy. Each preset must be visually distinct at the standard display size.

## 9. Style system

Create a `StyleProfile` that centralises outline colour and width tiers, line cap and join defaults, corner roundness, palette roles, shadow opacity and direction, highlight intensity, gradient policy, detail density, proportions, and spacing.

Initial profile: `chibi-classic`, based on the supplied references. Keep style profiles data-driven so alternate styles can be introduced without duplicating geometry algorithms.

Do not add a dozen styles in the first milestone. Prove one excellent style first.

## 10. Playground requirements

The playground is the art-direction workbench for the vertical slice.
- Character preview on a neutral background
- Width/height presets and zoom
- Controls for seed, expression, hair, palette, outfit, and accessory
- Generate variation button with visible seed
- Reset to known fixture
- Side-by-side comparison of two variants
- Optional layer visibility toggles
- Display of the normalised specification
- Copy specification as JSON
- Export SVG and PNG
- Clear error feedback for unsupported combinations

The preview must render from the same engine API used by external consumers.

## 11. Export and coordinate policy

- Use logical viewBox coordinates independent of requested pixel dimensions.
- Preserve aspect ratio unless explicit crop/fit behavior is requested.
- Provide configurable transparent or solid backgrounds.
- Include predictable padding and bounds.
- SVG output must avoid unnecessary metadata and nondeterministic IDs.
- PNG export must specify dimensions and pixel ratio explicitly.
- Document font handling; first-slice character art should not depend on external fonts for facial or silhouette geometry.

## 12. Testing and visual review

### Unit tests
- PRNG repeatability and stream independence
- Geometry helpers and bounds
- Schema validation and default normalisation
- Component compatibility and attachment resolution
- Layer ordering and occlusion constraints

### Renderer tests
- Stable SVG structure and serialization
- Valid viewBox and output bounds
- Explicit escaping of attribute values
- SVG rendering for all curated fixtures
- Raster export at target sizes

### Visual fixtures
Maintain named fixed-seed fixtures:
- `starter-happy`
- `starter-neutral`
- `starter-sad`
- `hair-variety-a`
- `outfit-variety-a`
- `accessory-showcase`
- `palette-contrast-check`

Review each fixture at thumbnail, normal game UI, and enlarged inspection sizes. Visual snapshots are reviewed intentionally; do not blindly update snapshots to hide regressions.

## 13. Accessibility and developer experience

- Playground controls must have labels and keyboard access.
- The preview should have a textual description or accessible label.
- Errors should identify the offending field/component.
- Public types and examples should make a valid first render straightforward.
- Avoid requiring a developer to use the playground to generate assets programmatically.

## 14. Performance expectations

First milestone is about quality and a clean API, not premature optimisation.
- Character generation should be synchronous and inexpensive for a single character.
- Do not rebuild unchanged geometry during simple playground UI updates where memoisation is straightforward.
- Keep the scene representation compact.
- Profile batch generation only after correctness and visual quality are established.
- Add caching only with clear cache keys including spec, seed, style, and engine/schema version.

## 15. Implementation sequence

### Slice A — Project skeleton
- Vite + React + TypeScript
- Strict TypeScript, linting, formatting, Vitest
- Module layout and public entry point
- CI for install, typecheck, lint, and tests

### Slice B — Scene and SVG foundation
- Core geometry, transforms, bounds
- Minimal scene graph
- Style tokens and one palette
- Stable SVG renderer
- First renderer fixtures

### Slice C — First hand-authored character
- Build one attractive character using explicit parameters
- Validate silhouette, stroke, palette, expression, and layering
- Do not begin random variation until this character is visually approved

### Slice D — Modular composition
- Split body, face, hair, outfit, and accessories into components
- Define anchors and occlusion constraints
- Add schema validation and serialisation

### Slice E — Deterministic variation
- Seeded PRNG and independent category streams
- Compatibility rules
- Curated variations and fixed fixtures

### Slice F — Raster export and playground
- Canvas export
- Playground controls and comparison view
- JSON copy and SVG/PNG download
- End-to-end checks

## 16. Implementation Green — design approval to begin implementation

**Decision: APPROVED.** This gate authorizes implementation to begin; it does not claim that the engine has been implemented, tested, or released.

The design gate is satisfied when:
1. The architecture review resolutions are incorporated into the source-of-truth blueprint.
2. The engine/core versus browser-adapter boundary is explicit and consistent across documents.
3. The authored `CharacterSpec`, seeded `GenerationRequest`, `ResolvedCharacter`, and `CharacterScene` stages have unambiguous responsibilities.
4. Seed ownership and independent named random streams are specified.
5. Component IDs, palette tokens, compatibility, anchors, and deterministic occlusion rules are defined.
6. Generation inputs are separate from render/export dimensions and browser-only types.
7. Versioning, renderer parity, error behavior, and visual review gates are documented.
8. The implementation task breakdown is dependency-ordered and has acceptance checks.
9. The first implementation milestone is constrained to Slice A, then the hero-character vertical slice; future asset families remain deferred.

All nine design conditions are now documented across this blueprint, the architecture review, and the implementation task breakdown.

**Implementation authorization:** begin with Slice A (repository scaffold and quality gates). Continue through the planned slices in order. Stop for human visual review after the hand-authored hero character; do not begin procedural variation until that art is approved.

**Important distinction:** the 12 release-quality criteria are not prerequisites for this design approval. They remain delivery criteria for ChibiForge 0.1 and must pass before the first release is called complete.

## 17. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Output looks like generic clip-art | Build and approve one hero character before component proliferation |
| Modular parts look disconnected | Shared anchors, overlap rules, and explicit occlusion constraints |
| Random combinations become ugly | Whitelisted compatibility data and curated palettes |
| Small-size details become noisy | Multi-size fixture review and detail-density tokens |
| SVG details leak into generators | Renderer-neutral scene graph boundary |
| Defaults change old saved assets | Versioned specs and migration policy |
| Too much framework too early | One app, focused modules, no empty future packages |
| Playground becomes the engine | Public engine API is independent and separately tested |

## 18. Definition of done for the first release

ChibiForge 0.1 is ready when a developer can import the engine, provide or generate a valid character specification, render the same character consistently as SVG or PNG at chosen dimensions, inspect the result in the playground, and rely on automated tests to catch deterministic, structural, and visual regressions.

**The standard is not “it renders.” The standard is “it looks deliberately art-directed, is reproducible, and is genuinely useful in a game.”**

## 19. Architecture review resolutions (authoritative)

The decisions in [ARCHITECTURE_REVIEW.md](ARCHITECTURE_REVIEW.md) are incorporated into the sections above and form the implementation contract. If an example elsewhere conflicts with these normative contracts, the normative contracts govern.

### 19.1 Three distinct data stages

The engine must distinguish:

- **CharacterSpec:** versioned, serializable authored intent and explicit overrides.
- **ResolvedCharacter:** a fully resolved deterministic record of component IDs, normalized values, palette tokens, resolved choices, root seed, generator version, and style version.
- **CharacterScene:** renderer-neutral geometry and style primitives. Rendering performs no procedural selection.

The same ResolvedCharacter must compose into the same CharacterScene regardless of output backend.

### 19.2 Seed ownership

The generation request owns the root seed. CharacterSpec does not carry hidden random state. Named independent random streams are derived from the root seed for categories such as hair, outfit, accessories, and expression. The ResolvedCharacter records the effective seed and resolved choices so it can be reproduced without rerolling.

### 19.3 Semantic component and palette IDs

Component styles, expressions, body profiles, hair styles, outfits, and accessories use stable registered IDs, not unconstrained display strings. Palette roles and semantic colour tokens are preferred over raw colour values. Explicit colour overrides are validated and normalized. Unknown IDs and invalid combinations produce actionable typed errors; no silent substitution is permitted.

### 19.4 Composition constraints

Component definitions declare attachment slots, provided anchors, compatibility constraints, bounds, and ordering relationships. The composer resolves ordering deterministically. Missing anchors, incompatible components, and ordering cycles are errors. The illustrative draw-order list in section 8.3 is the default chibi character profile, not a universal ordering rule for every future asset family.

### 19.5 Platform-neutral engine boundary

Core generation, scene construction, and SVG serialization must not depend on React, Vite, DOM types, window, or document. Browser Canvas rasterization and download helpers live in a separate browser adapter consumed by the playground. The public core API must not return browser-only Blob values. A Node raster adapter may be added later without changing CharacterSpec or CharacterScene.

### 19.6 Generation and rendering options

Generation is independent of output dimensions. Width, height, fit, padding, background, and pixel ratio belong to renderer/export options. One resolved character and scene must be renderable at multiple output sizes without regeneration.

### 19.7 Versioned visual behavior

Resolved output records schemaVersion, generatorVersion, styleId, and styleVersion. Changes that alter component meaning or visual geometry are versioned. Saved specifications must not silently acquire a new appearance because a default, component definition, or style profile changed. Use explicit migrations or preserve the prior resolved output.

### 19.8 Renderer parity

The scene graph is the single source of visual geometry. SVG and raster adapters consume the same scene. Numeric formatting, node identifiers, attribute ordering, bounds, and viewBox framing must be canonicalized for stable SVG serialization. Renderer-specific capabilities are declared; unsupported effects return typed errors or documented fallbacks rather than silently disappearing.

### 19.9 Visual gate

Build and art-direct one hero character before expanding the catalogue. Review the fixed reference fixtures at thumbnail, normal UI, and enlarged inspection sizes. Intentional visual changes require updated evidence and a short review note. Automated diffs flag changes; human review decides whether the art improved.

### 19.10 Platform-neutral public API target

The platform-neutral public API is:

```ts
validateCharacterSpec(input: unknown): CharacterSpec;
normaliseCharacterSpec(spec: CharacterSpec): CharacterSpec;
resolveCharacter(spec: CharacterSpec, request: GenerationRequest): ResolvedCharacter;
composeCharacter(resolved: ResolvedCharacter): CharacterScene;
renderCharacterSvg(scene: CharacterScene, options?: SvgRenderOptions): string;
```

Raster output is provided by an environment-specific adapter, for example a browser adapter that returns Blob, rather than by the platform-neutral core.
