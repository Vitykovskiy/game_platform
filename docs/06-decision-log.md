# Decision Log

Use ADR-lite entries. Add new decisions to the top.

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
