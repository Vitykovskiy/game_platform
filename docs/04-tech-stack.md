# Tech Stack

## Current Decision Status

Status: `Monorepo baseline and web shell established`

## Candidate Stack Summary

| Area | Selected | Why | Alternatives | Risks |
| --- | --- | --- | --- | --- |
| Frontend | Vue 3 + Vite | Matches the preferred UI stack, keeps client code approachable, and works well with modular app shells around a canvas-driven runtime. | React, plain TypeScript client | The gameplay runtime may end up canvas-centric enough that UI and game-loop boundaries need strict discipline. |
| Backend | Node.js + NestJS later | Fits the preferred language ecosystem and provides a future-ready modular backend seam without requiring immediate backend delivery. | Express, Fastify without NestJS | Premature backend abstractions could slow down the first playable build if introduced too early. |
| Data | JSON or TypeScript config-driven content definitions | Supports the first designer-facing step without requiring a full editor or backend CMS. | Hardcoded gameplay values, external CMS too early | Poor schema design could make future designer workflows brittle. |
| Infra | Monorepo with pnpm workspaces | Supports shared packages for game runtime, content schema, UI shell, and future API services. | Multiple repos, npm workspaces | Tooling complexity can be overdesigned before the first vertical slice exists. |

## Official Documentation And Best Practices

Record only official or primary sources for selected technologies.

- Technology: Vue 3
  Official docs: https://vuejs.org/guide/introduction.html
  Key best practices: Keep state flow explicit, use components for UI shell concerns, and isolate imperative canvas logic behind clear adapters instead of leaking it through component trees.
  Project conventions: Use Vue for menus, overlays, shell state, and debug panels rather than for the inner frame-by-frame game loop.

- Technology: Vite
  Official docs: https://vite.dev/guide/
  Key best practices: Keep the dev loop fast, use native ESM during development, and leverage static asset handling deliberately for game resources.
  Project conventions: Use Vite as the default local development entry point for the web client.

- Technology: Node.js
  Official docs: https://nodejs.org/en/docs
  Key best practices: Prefer stable and LTS-ready platform features for project tooling and future backend runtime boundaries.
  Project conventions: Keep shared tooling and future services inside the same JavaScript and TypeScript runtime family.

- Technology: NestJS
  Official docs: https://docs.nestjs.com/
  Key best practices: Organize server code around modules and explicit boundaries so backend capabilities can be added incrementally later.
  Project conventions: Do not introduce a running backend in the first iteration, but preserve clean contracts for future API and progression services.

- Technology: pnpm workspaces
  Official docs: https://pnpm.io/workspaces
  Key best practices: Use workspaces for dependency isolation, shared packages, and monorepo discipline rather than ad hoc copy-paste between apps.
  Project conventions: Prefer shared packages for content schema, engine primitives, and future cross-app types.

- Technology: @vitykovskiy/canvas-sprite-animations
  Official docs: https://github.com/Vitykovskiy/sprite-animations
  Key best practices: Keep animation playback data-driven, isolate rendering behind a small adapter, and let gameplay systems trigger animation phases instead of coupling animation state to UI components.
  Project conventions: Use the library inside the runtime package for combat effects and future sprite playback, not inside Vue components.

## Project Conventions

- Prefer TypeScript across application and shared packages.
- Keep the gameplay runtime separated from framework-specific UI code.
- Treat content definitions as versioned project assets, not as incidental constants embedded across the codebase.
- Add tests first around deterministic systems: event timing, content parsing, and scenario rules.
- Defer deployment conventions until a hosted environment is needed.
- Use `apps/web` for the Vue shell, `apps/api` as the reserved backend boundary, and `packages/*` for shared runtime code.
- Run local verification through `pnpm typecheck` and `pnpm build`.
- Use `packages/content-config` as the source of truth for scenario definitions, attack timelines, and asset manifests.
- Support three asset manifest modes in the content schema: `sprite-sheet`, `frame-sequence`, and `generated`.

## Risks

- Canvas performance may dominate gameplay quality regardless of the UI framework choice.
- Asset pipeline choices made too early may constrain animation flexibility or load times.
- A monorepo can help shared code, but it can also hide unnecessary complexity if package boundaries are vague.

## Review Trigger

Update this file whenever the selected stack, runtime constraints, or critical practices change.
