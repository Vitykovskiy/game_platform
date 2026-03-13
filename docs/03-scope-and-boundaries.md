# Scope And Boundaries

## In Scope

- A playable web-based vertical slice for typing-driven combat in an isometric dark fantasy setting.
- Main menu and pause menu.
- Enemy movement toward a stationary player character.
- Typing-based targeting and kill resolution.
- Core event sequencing between gameplay, animation, sound, and hit timing.
- Asset loading support for sprite sheets and frame folders.
- Initial progression hooks such as experience gain after scenario completion.
- A data-driven content layer for at least enemies, words, encounter setup, and asset references.
- A first shared content package with scenario schema, attack configuration, and asset manifests.
- Architectural preparation for a future Node.js and NestJS backend in a monorepo.

## Out Of Scope

- Live backend services in the first iteration.
- User accounts and authentication.
- Cloud persistence or cross-session progression storage.
- Multiplayer.
- Full visual content editor for game designers.
- External dictionary API integration in the first iteration.

## First Version Constraints

- Timeline constraints: Build iteratively around one playable scenario first.
- Budget constraints: Avoid unnecessary paid services and infrastructure during validation.
- Team constraints: The project is initially developed and evaluated by a single owner before broader testing.
- Data or integration constraints: Initial content should work with local data and late-arriving art assets.

## Deferred Scope

- Expanded progression systems and richer RPG layer beyond baseline experience hooks.
- Dictionary API integration.
- Formal designer tooling beyond structured data configuration.
- Advanced performance targets such as explicit FPS budgets as release gates.
- Broader content packs, multiple scenarios, and production-grade balancing.

## Boundary Notes

Use this file to stop scope drift. If something is intentionally not part of the first version, say it here.
