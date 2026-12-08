# ChibiForge Engine Charter

**Status:** Draft baseline  
**Purpose:** Define what ChibiForge is, what it is not, and the principles that govern its design.

## 1. Vision

ChibiForge is a standalone procedural 2D art engine that turns structured descriptions and reusable drawing components into polished illustrated assets for games and interactive applications.

Its first signature style is a friendly, expressive chibi aesthetic with bold dark outlines, compact bodies, oversized heads, appealing facial features, carefully controlled pastel-to-vibrant palettes, and restrained highlights and shadows.

The long-term ambition is a small digital art studio expressed as software: a coherent system for creating characters, creatures, items, props, and environments without requiring conventional hand-painted image files as the primary source of truth.

## 2. Product outcomes

A successful engine should let a developer:

- Describe an asset using typed, serialisable data.
- Compose it from reusable visual components.
- Render it consistently at different dimensions.
- Reproduce it exactly from the same configuration and seed.
- Inspect and adjust it in a visual playground.
- Export it in practical formats for game use.
- Reuse the same asset definitions across projects.

## 3. Core principles

### 3.1 Controlled proceduralism
Procedural generation is governed by art direction. Randomness is constrained by valid component combinations, palettes, proportions, and style rules.

### 3.2 Composition over accumulation
More detail does not automatically mean better art. Every shape must support silhouette, readability, expression, material identity, or visual hierarchy.

### 3.3 Consistent visual grammar
Stroke widths, corner treatments, shading, highlights, proportions, and palette relationships are shared design tokens rather than independent decisions in every asset.

### 3.4 Determinism
Generation must be reproducible. A saved configuration must remain renderable even as the component library grows; schema versions and migration rules will protect saved assets.

### 3.5 Separation of concerns
Asset description, procedural decisions, geometry construction, scene composition, rendering, and export must remain distinct layers.

### 3.6 Progressive ambition
The engine earns complexity through validated milestones. A beautiful, robust character renderer is more valuable than a broad but inconsistent collection of unfinished generators.

## 4. Initial product boundary

The first milestone is a **Chibi Character Vertical Slice**:

- A typed character specification
- A consistent body and head construction system
- At least several controlled face, hair, clothing, and accessory variations
- A small expression set
- Layer ordering and occlusion rules
- Deterministic rendering
- SVG output and raster export
- A playground that can inspect and compare configurations

The exact component count and acceptance thresholds will be established in the implementation blueprint.

## 5. Future domains

The architecture should make room for, but not prematurely implement:

1. Character and outfit generation
2. Facial expression and pose libraries
3. Creature and monster construction
4. Weapons, armour, tools, and equipment
5. Potions, resources, collectibles, and inventory icons
6. Furniture, props, and interactable objects
7. Modular rooms and environment scenes
8. Animation timelines and reusable motion behaviours
9. Style packs and controlled alternate art directions

## 6. Explicit non-goals

ChibiForge is not intended to become:

- A game engine or gameplay framework
- A replacement for all bespoke illustration
- A free-form image generator with no compositional constraints
- A 3D modelling package
- A runtime-specific asset system

## 7. Quality bar

Every first-party asset family must be judged against:

- Silhouette readability
- Consistent line quality
- Palette harmony
- Clear focal hierarchy
- Attractive proportions
- Appropriate detail density
- Legibility at intended display sizes
- Deterministic reproduction
- Accessible configuration and export

## 8. Decision governance

This charter is the high-level product source of truth. Technical decisions belong in the architecture and implementation blueprint. Changes that alter the engine's purpose, first milestone, or foundational principles should be recorded as explicit decisions rather than silently changing implementation assumptions.
