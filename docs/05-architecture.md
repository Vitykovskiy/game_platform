# Architecture

## System Context

The first iteration is a client-first game platform. The player interacts with a browser-based runtime that combines a Vue application shell with a canvas-driven gameplay engine. A future backend may provide progression, persistence, and broader game services, but the first vertical slice runs locally without a live server dependency.

Current workspace layout:

- `apps/web`: Vue shell and runtime host
- `apps/api`: deferred backend boundary
- `packages/game-runtime`: framework-agnostic runtime surface for the gameplay loop
- `packages/content-config`: content schema, sample content set, and loader for scenarios and asset manifests

## Components

| Component | Responsibility | Inputs | Outputs | Notes |
| --- | --- | --- | --- | --- |
| Web App Shell | Menus, pause state, loading flow, overlays, and session entry | User UI actions, game state snapshots | Commands to game runtime, rendered UI | Implemented in `apps/web` |
| Game Runtime | Frame loop, entity updates, combat rules, typing input resolution, and event dispatch | Input events, content config, asset handles | Render state, gameplay events, scenario outcomes | Implemented in `packages/game-runtime` and kept framework-agnostic |
| Render Layer | Draw world, entities, effects, and animation frames | Runtime scene state, animation state | Canvas output | Must be optimized for canvas performance |
| Animation Adapter | Bridge runtime events to `@vitykovskiy/canvas-sprite-animations` | Gameplay events, entity state, asset metadata | Animation playback state | Core integration seam; now used for generated release and impact effects |
| Audio System | Play timed sound effects and layered combat audio | Gameplay events, timing payloads | Sound playback | Implemented with a lightweight Web Audio scheduler for the first combat phases |
| Content Config | Define enemies, names, encounters, attack timelines, and asset references | Static files, future editor output | Parsed scenario definitions and asset manifests | Implemented in `packages/content-config` |
| Asset Loader | Resolve sprite sheets, frame folders, generated effects, and future audio assets | Asset manifests, file references | Runtime-ready asset metadata and future cached assets | Late assets must not require code rewrites |
| Future API | Progression, persistence, content services | Web client requests | Saved or shared game state | Reserved in `apps/api`; deferred beyond first iteration |

## Responsibility Boundaries

- Frontend: UI shell, game bootstrap, input capture, local content loading, and local gameplay execution.
- Backend: Deferred; reserve API boundaries for future progression and persistence features.
- Data layer: Static configuration files and asset manifests in the first iteration, resolved through `packages/content-config`.
- Infrastructure: Monorepo tooling, local development workflow, and asset packaging.
- External integrations: None required in the first iteration beyond local package dependencies.

## Data Flows

1. The player starts a scenario through the Vue shell, which initializes the gameplay runtime with scenario and asset configuration.
2. The runtime owns the typing buffer, target matching, and kill resolution for the active scenario while Vue remains responsible for shell controls and overlays.
3. The content loader resolves the selected scenario and its asset manifest, then passes normalized definitions into the runtime and animation adapter.
4. The runtime updates enemy movement, typing state, combat state, and event timelines on each frame.
5. Combat phases such as windup, release, impact, and recover are emitted inside the runtime and drive both animation playback and timed audio playback through explicit event payloads.
6. Scenario completion produces progression outcomes that the shell can display immediately and a future backend can persist later.

## Integrations

- GitHub
- External APIs: None in the first iteration
- Internal systems: `@vitykovskiy/canvas-sprite-animations`

## Technical Risks

- Canvas rendering and update performance under enemy movement, effects, and animation playback.
- Correct enemy routing and movement trajectories in an isometric space.
- Event synchronization across gameplay logic, animation playback, projectile timing, and sound playback.
- Premature coupling between Vue UI code and the frame-driven game runtime.

## Update Rule

If implementation changes component responsibilities, data flow, or integration assumptions, update this file together with `docs/06-decision-log.md`.
