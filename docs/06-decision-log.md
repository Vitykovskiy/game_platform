# Decision Log

Use ADR-lite entries. Add new decisions to the top.

## 2026-03-13 - Define the first content pack around a constrained isometric action set

- Decision: Limit the first production contract to a narrow dark fantasy combat set with one viewport target, one sample scenario, and a minimal action list for player and enemies.
- Reason: The current milestone needs a usable content brief more than a broad asset taxonomy.
- Consequences: The first asset pack can stay intentionally small, while future milestones can expand direction sets, animation states, and scenario complexity from a stable base.

## 2026-03-13 - Move scenario and asset definitions into a shared content package

- Decision: Store the first scenario, attack configuration, and asset manifest in `packages/content-config` and load them into the runtime through a resolver.
- Reason: The next stage of the project requires content changes without editing low-level runtime code.
- Consequences: Runtime defaults are now driven by content schema, and future designer-facing workflows can build on the same manifest format.

## 2026-03-13 - Drive combat timing through phased runtime events

- Decision: Resolve attacks through explicit runtime phases (`windup`, `release`, `impact`, `recover`) instead of immediate kill resolution on typed matches.
- Reason: Animation sync and sound sync need a shared event timeline before real assets are introduced.
- Consequences: Typed matches now start a combat sequence, and future asset-backed animations and sounds can subscribe to the same phase model without redesigning the gameplay loop.

## 2026-03-13 - Keep typing input resolution inside the gameplay runtime

- Decision: The Vue shell forwards keyboard input during active gameplay, but the runtime owns the input buffer, target matching, and kill resolution.
- Reason: Typing combat is gameplay state, not UI state, so it should live with the frame loop and combat rules.
- Consequences: Future combat systems can extend the runtime package without moving input matching into components or overlays.

## 2026-03-13 - Use Vue only for shell state and keep the frame loop in a shared runtime package

- Decision: Implement the web baseline with Vue for menus, overlays, and session controls, while the canvas runtime lives in `packages/game-runtime`.
- Reason: The project needs a clear boundary between reactive UI concerns and the imperative game loop before real gameplay systems are added.
- Consequences: Future gameplay tasks should extend the runtime package and expose narrow adapters to the Vue shell instead of embedding frame-driven logic in components.

## 2026-03-13 - Establish the repository as a pnpm workspace monorepo

- Decision: Use `pnpm-workspace.yaml` with `apps/web`, `apps/api`, and `packages/*` as the initial repository structure.
- Reason: The first delivery task requires a monorepo-ready baseline that can host the current web shell and a deferred backend without splitting the project into multiple repos.
- Consequences: Shared code should move into packages early, and application-specific code should stay inside the corresponding app workspace.

## 2026-03-13 - Use a client-first monorepo and defer backend runtime

- Decision: Treat the first iteration as a client-first playable demo in a monorepo, while preserving a future seam for a Node.js and NestJS backend.
- Reason: The first milestone is gameplay validation, not online services, but the preferred ecosystem and future expansion path are already known.
- Consequences: The repository should support shared packages early, while backend runtime work remains explicitly out of scope for the first playable slice.

## 2026-03-13 - Build the first iteration as a small data-driven core

- Decision: Avoid both a throwaway prototype and a full designer tool in v1; instead build a small data-driven gameplay core.
- Reason: The project needs a playable demo now and a path toward designer-configurable content later.
- Consequences: Enemy definitions, encounter setup, asset references, and core event data should live in structured content definitions rather than being spread across low-level code.

## 2026-03-13 - Position the product as a dark fantasy typing action-RPG

- Decision: Frame the product as an isometric dark fantasy action-RPG with typing combat rather than tying it to a single external game reference.
- Reason: This preserves the target mood and genre while avoiding unnecessary dependence on another game's identity.
- Consequences: Visual, audio, and scenario design should align with dark fantasy direction, while references such as `zty.pe` remain mechanic inspirations only.

## 2026-03-13 - Establish template operating model

- Decision: Use repository docs as the source of truth for project context and GitHub Issues plus GitHub Project as the source of truth for delivery state.
- Reason: New agent sessions must be able to resume work predictably without relying on transient context.
- Consequences: Documentation and issue hygiene become mandatory parts of task completion.
