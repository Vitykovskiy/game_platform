# Content Production Spec

## Purpose

This document defines the first production contract for gameplay content, art handoff, and scenario setup. It exists so a designer or artist can prepare the first asset batch and scenario data without reverse-engineering runtime code.

## First-Version Goal

The first playable slice needs one complete scenario that can be launched, played, and cleared in the current local build. Content should target a dark fantasy combat vignette rather than a broad RPG ruleset.

## Runtime Target

- Viewport target: `960x640`
- Current player position in sample scenario: `x=480`, `y=500`
- Player movement: `disabled` in the first playable slice
- Enemy behavior: move toward the player until melee distance
- Input model: type full enemy name to trigger an attack sequence

## Required Action Set

The first test asset batch only needs to cover the minimum combat loop:

- Player `idle`
- Player `attack-windup`
- Player `attack-release`
- Player `attack-recover`
- Enemy `move`
- Enemy `hit`
- Enemy `death`

If a provided pack does not yet include all of these as real art assets, the runtime may temporarily fall back to generated effects, but the action names above are the production target.

## Direction And Angle Expectations

For the first version, do not overbuild directional coverage. Use a constrained isometric angle set:

- `front-left`
- `front-right`
- `back-left`
- `back-right`

Minimum rule for v1:

- Player attack assets may start with a single fixed facing if needed for speed.
- Enemy movement should eventually support all four isometric facings.
- If only one enemy facing is available for the first test pack, it must be documented in the content set and treated as a temporary limitation.

## Asset Packaging Modes

The content schema already supports three manifest modes:

- `sprite-sheet`
- `frame-sequence`
- `generated`

Usage policy for v1:

- Use `generated` only for temporary prototype effects or placeholders.
- Use `sprite-sheet` for compact repeated animations where a regular grid is practical.
- Use `frame-sequence` when frames are exported separately or irregularly.

## Asset Naming And Identity

Use stable IDs in manifests and keep asset IDs semantic rather than file-based.

Examples:

- `hero-attack-spritesheet`
- `ghoul-walk-frames`
- `effect-arrow-flight`

Recommended file naming:

- `walk-01.png`, `walk-02.png`, `walk-03.png`
- `attack-sheet.png`
- avoid spaces and localized filenames in production assets

## Frame And Resolution Guidance

These are initial working constraints, not final production ceilings:

- Viewport: `960x640`
- Character frame target: start around `96x96` to `160x160`
- Effect frame target: start around `64x64` to `128x128`
- Keep sprite-sheet grids regular
- Keep transparent padding predictable and consistent across frames

For first validation:

- prefer smaller assets with clean silhouettes over large detailed renders
- prioritize readability of enemy labels and combat timing over visual density

## Animation Timing Contract

The first scenario currently uses this attack timeline:

- `windupMs=180`
- `releaseMs=320`
- `impactMs=520`
- `recoverMs=700`

Interpretation:

- `windup`: bow draw or preparation
- `release`: projectile launch moment
- `impact`: hit confirmation on target
- `recover`: return to idle-ready state

Any first asset pack should be designed so those beats remain readable even if the exact timing is tuned later.

## Audio Cue Contract

Current content schema expects:

- `bow-draw`
- `bow-release`
- `arrow-impact`

These are cue IDs, not final file names. Final audio files can change later as long as the content mapping preserves these logical event names.

## Sample Scenario Spec

Scenario ID: `crypt-gate`

Intent:

- Present a single contained encounter that validates the typing combat loop and phased attack timeline.

Player:

- stationary at `480,500`
- radius `28`

Enemies:

- `ghoul-1`: name `ghoul`, spawn `120,90`, radius `26`, speed `0.95`
- `wretch-1`: name `wretch`, spawn `820,110`, radius `24`, speed `1.05`
- `shade-1`: name `shade`, spawn `180,250`, radius `22`, speed `1.2`
- `reaver-1`: name `reaver`, spawn `760,210`, radius `28`, speed `0.8`

Completion rule:

- scenario completes when all enemies are dead

## Technical Constraints For Artists And Designers

- Enemy names must stay readable above the sprite silhouette.
- Assets should not assume camera zoom changes in v1.
- The first batch should optimize for quick loading and visual clarity, not maximal fidelity.
- Content changes should happen in `packages/content-config`, not by editing gameplay constants in the runtime.

## Known Temporary Simplifications

- The runtime currently uses generated effects for release, projectile, and impact feedback.
- The first playable slice does not yet load real sprite-sheet or frame-sequence animation assets into active combat rendering.
- A full visual content editor is out of scope for v1.

## Handoff Checklist

Before a first external asset pack is considered usable:

- required action names are mapped
- intended facing coverage is declared
- asset packaging mode is declared
- frame dimensions are known
- manifest IDs are stable
- scenario references resolve without runtime code edits
