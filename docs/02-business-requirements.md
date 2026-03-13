# Business Requirements

## Business Requirements

- `BR-001`: Deliver a playable web demo of an isometric dark fantasy action-RPG centered on typing combat.
- `BR-002`: The first iteration must validate the game feel for the author before any monetization or public release is considered.
- `BR-003`: The platform must be designed for iterative expansion so future content can be configured without repeated low-level engine changes.
- `BR-004`: The project must establish technical constraints for content production, including animation angles, actions, asset formats, and runtime expectations.

## Functional Requirements

- `FR-001`: The game must provide a main menu and an in-game pause menu.
- `FR-002`: The game must run a combat scenario where enemies move toward a stationary player character.
- `FR-003`: Each enemy must expose a visible text label or name that can be typed by the player.
- `FR-004`: When the player types the correct enemy name, the player character must execute an attack and the targeted enemy must die.
- `FR-005`: The gameplay runtime must support phased events so attacks can coordinate animation timing, audio timing, projectile timing, hit timing, and death reactions.
- `FR-006`: The client must support both sprite-sheet based assets and frame-folder based assets.
- `FR-007`: The gameplay must support basic progression outcomes after a scenario, including experience gain and character improvement hooks.
- `FR-008`: Core gameplay content must be configurable through data, including at minimum enemy definitions, words or names, encounter setup, and asset references.

## Non-Functional Requirements

- `NFR-001`: The first iteration must be architected for acceptable canvas performance under active enemy movement and animation playback.
- `NFR-002`: The client architecture must keep a clean integration seam for a future Node.js and NestJS backend.
- `NFR-003`: Asset loading must be structured to support fast startup and predictable runtime behavior.
- `NFR-004`: Event timing between gameplay logic, animation playback, and audio playback must be deterministic enough for perceived sync.
- `NFR-005`: The repository structure should support a monorepo workflow for future client and server applications.

## Acceptance Criteria

- A local playable build exists and can be launched reliably.
- A user can enter a scenario from the main menu, pause the game, resume, and complete the scenario.
- Enemies approach the player, display targetable names, and die when their names are typed correctly.
- The game demonstrates synchronized attack-related events across gameplay logic, animation, and sound.
- At least one sample scenario and one sample content set are configurable without rewriting the game loop.
- The project documentation captures the first-version scope, architecture direction, and stack decisions.

## Open Questions

- What exact content schema should be exposed to non-programmer designers in the second iteration.
- What screen resolutions, sprite dimensions, and asset packaging limits should become hard production standards.
- Which specific progression systems beyond experience gain should enter the first post-demo milestone.

## Assumptions

- The first iteration will use a local word set or static data source instead of an external dictionary API.
- Backend runtime, accounts, persistence, and multiplayer are not required for the first playable demo.
- The custom animation library `@vitykovskiy/canvas-sprite-animations` will be a primary dependency in the client runtime.
