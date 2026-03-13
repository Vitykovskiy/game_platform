# Game Platform

Monorepo for a web-based isometric dark fantasy action-RPG centered on typing combat. The project starts with a Vue application shell, a canvas-hosted runtime, and a client-first delivery model for the first playable slice.

## Purpose

This repository keeps project discovery, planning, implementation, and delivery state in one place:

- the repository is the source of truth for goals, requirements, architecture, decisions, workflow, integrations, and vector DB configuration;
- GitHub Issues and GitHub Project are the source of truth for backlog, task status, and current execution;
- the agent must complete business task intake before implementation planning;
- important state must be persisted to repository artifacts and GitHub, not left in transient session context.

## Workspace Layout

- `apps/web`: Vue 3 + Vite application shell
- `apps/api`: reserved backend application boundary for future Node.js/NestJS work
- `packages/game-runtime`: framework-agnostic canvas runtime host and runtime API
- `docs/`: canonical product, stack, architecture, and workflow documentation

## Local Development

Prerequisites:

- Node.js
- pnpm

Install dependencies:

```bash
pnpm install
```

Start the web shell:

```bash
pnpm dev
```

Run verification:

```bash
pnpm typecheck
pnpm build
```

## GitHub Project

Project URL: `https://github.com/users/Vitykovskiy/projects/5`

Use the project board as the canonical delivery tracker for Epics and implementation tasks.

## Optional Vector DB

Vector DB is optional infrastructure, not a default part of project setup.

The agent may propose it only after:

1. business task intake is finished;
2. environment readiness is checked;
3. the use case justifies semantic retrieval or indexing.

If you agree:

1. the agent asks which embedding provider or model to use;
2. the decision is recorded in `docs/08-vector-db.md`;
3. you create `.env` from `.env.example` and fill it;
4. the agent starts `docker-compose.vector-db.yml`.

## Limitations And Assumptions

- The first playable slice is client-first; backend runtime remains deferred.
- Vue owns menus, overlays, and shell state, while the frame loop stays inside the runtime package.
- `tasks/` may hold temporary local notes, but final state must be reflected in docs and GitHub.
- Shell scripts are written for `bash`; on Windows, direct PowerShell commands may be more reliable unless Git Bash or WSL is configured.
