# Product Vision

## Problem

There is no controlled foundation yet for building a web-based isometric dark fantasy action-RPG around typing combat. A one-off prototype would not be enough because the long-term goal is not only to prove a single combat loop, but to create a reusable gameplay platform where low-level engine behavior is implemented once and future content can be assembled without repeatedly rewriting core systems.

## Value Proposition

The project should produce a playable demo that feels satisfying enough for the author to return to voluntarily. If the core loop is personally engaging, it becomes a credible base for external playtesting and later expansion into a broader game product.

- Primary business outcome: Validate a compelling typing-based action-RPG core loop through a playable demo.
- Secondary business outcome: Establish a reusable platform and content model that can support iterative scenario and progression design.
- Why now: The first iteration can stay intentionally narrow while still forcing the right decisions around gameplay events, animation timing, audio, asset loading, and performance.

## Target Users

- Primary users: The project author as the first player and evaluator.
- Secondary users: A small circle of playtesters after the first playable build.
- Internal stakeholders: Developer and future game designer roles working on the same platform.

## High-Level Use Cases

1. Start a dark fantasy combat scenario, type enemy names, and clear a dungeon-like encounter.
2. Gain experience after a completed scenario and improve the character over repeated sessions.
3. Adjust content, enemy parameters, words, assets, and encounter definitions through data rather than low-level engine rewrites.

## Constraints

- Budget: Personal project budget; avoid unnecessary infrastructure in the first iteration.
- Timeline: Iterative delivery, starting with a single playable vertical slice.
- Compliance or regulatory constraints: None identified at this stage.
- Technical or operational constraints: First iteration should avoid a live backend, must support animation and sound synchronization, and must account for canvas performance and enemy routing risks.

## Success Criteria

- Quantitative success signal: A single scenario can be completed from start to finish in a stable local build.
- Qualitative success signal: The author wants to replay the demo because the combat loop and progression feel promising.
- Review cadence: Reassess after each iteration and after the first closed playtest round.
