import type { ContentSet } from './types';

export const sampleContentSet: ContentSet = {
  id: 'crypt-gate-content',
  title: 'Crypt Gate',
  assets: [
    {
      id: 'effect-arrow-flight',
      kind: 'generated',
      generator: 'arrow-flight',
    },
    {
      id: 'effect-pulse-release',
      kind: 'generated',
      generator: 'pulse-release',
    },
    {
      id: 'effect-impact-burst',
      kind: 'generated',
      generator: 'impact-burst',
    },
    {
      id: 'hero-attack-spritesheet',
      kind: 'sprite-sheet',
      image: {
        src: '/assets/hero/attack-sheet.png',
      },
      grid: {
        frameWidth: 128,
        frameHeight: 128,
        columns: 8,
        rows: 2,
        totalFrames: 12,
      },
    },
    {
      id: 'ghoul-walk-frames',
      kind: 'frame-sequence',
      frames: [
        { src: '/assets/enemies/ghoul/walk-01.png' },
        { src: '/assets/enemies/ghoul/walk-02.png' },
        { src: '/assets/enemies/ghoul/walk-03.png' },
      ],
    },
  ],
  scenarios: [
    {
      id: 'crypt-gate',
      title: 'Crypt Gate',
      viewport: {
        width: 960,
        height: 640,
      },
      player: {
        spawn: {
          x: 480,
          y: 500,
        },
        radius: 28,
      },
      attack: {
        timeline: {
          windupMs: 180,
          releaseMs: 320,
          impactMs: 520,
          recoverMs: 700,
        },
        visuals: {
          releaseEffectAssetId: 'effect-pulse-release',
          projectileEffectAssetId: 'effect-arrow-flight',
          impactEffectAssetId: 'effect-impact-burst',
        },
        audio: {
          windupCue: 'bow-draw',
          releaseCue: 'bow-release',
          impactCue: 'arrow-impact',
        },
      },
      enemies: [
        { id: 'ghoul-1', name: 'ghoul', spawn: { x: 120, y: 90 }, radius: 26, speed: 0.95 },
        { id: 'wretch-1', name: 'wretch', spawn: { x: 820, y: 110 }, radius: 24, speed: 1.05 },
        { id: 'shade-1', name: 'shade', spawn: { x: 180, y: 250 }, radius: 22, speed: 1.2 },
        { id: 'reaver-1', name: 'reaver', spawn: { x: 760, y: 210 }, radius: 28, speed: 0.8 },
      ],
    },
  ],
};
