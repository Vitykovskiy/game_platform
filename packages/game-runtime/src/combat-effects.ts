import type { AssetDefinition, ResolvedContent } from '@game-platform/content-config';
import {
  createAnimationPlayer,
  createCanvasSpriteRenderer,
  createFrameSequence,
  type AnimationPlayer,
  type AnimationSnapshot,
  type CanvasSpriteRenderer,
  type FrameSequence,
} from '@vitykovskiy/canvas-sprite-animations';

type Point = {
  x: number;
  y: number;
};

type AnimatedEffect = {
  player: AnimationPlayer;
  sequence: FrameSequence;
  position: Point;
  scale: number;
};

export type ActiveArrowFlight = {
  from: Point;
  to: Point;
  progress: number;
};

export type CombatEffectsAdapter = {
  playRelease: (position: Point) => void;
  playImpact: (position: Point) => void;
  update: (deltaMs: number) => void;
  draw: (context: CanvasRenderingContext2D, arrowFlight: ActiveArrowFlight | null) => void;
};

export function createCombatEffectsAdapter(content: ResolvedContent): CombatEffectsAdapter {
  const renderer = createCanvasSpriteRenderer();
  const releaseAsset = content.assetsById.get(content.scenario.attack.visuals.releaseEffectAssetId);
  const projectileAsset = content.assetsById.get(content.scenario.attack.visuals.projectileEffectAssetId);
  const impactAsset = content.assetsById.get(content.scenario.attack.visuals.impactEffectAssetId);

  const releaseEffect = createEffect({
    renderer,
    frames: createGeneratedFrames(releaseAsset),
    duration: 220,
    scale: 1.1,
  });
  const impactEffect = createEffect({
    renderer,
    frames: createGeneratedFrames(impactAsset),
    duration: 260,
    scale: 1.3,
  });
  const arrowEffect = createEffect({
    renderer,
    frames: createGeneratedFrames(projectileAsset),
    duration: 180,
    scale: 0.95,
  });

  const effects = [releaseEffect, impactEffect, arrowEffect];

  return {
    playRelease(position) {
      releaseEffect.position = position;
      releaseEffect.player.reset();
      releaseEffect.player.play();
    },
    playImpact(position) {
      impactEffect.position = position;
      impactEffect.player.reset();
      impactEffect.player.play();
    },
    update(deltaMs) {
      for (const effect of effects) {
        effect.player.update(deltaMs);
      }
    },
    draw(context, arrowFlight) {
      if (arrowFlight) {
        const position = lerpPoint(arrowFlight.from, arrowFlight.to, arrowFlight.progress);
        arrowEffect.position = position;
        const arrowSnapshot = ensurePlaying(arrowEffect.player);
        drawEffect(renderer, context, arrowEffect, arrowSnapshot);
      }

      drawEffect(renderer, context, releaseEffect, releaseEffect.player.getSnapshot());
      drawEffect(renderer, context, impactEffect, impactEffect.player.getSnapshot());
    },
  };
}

function createGeneratedFrames(asset: AssetDefinition | undefined): HTMLCanvasElement[] {
  if (!asset || asset.kind !== 'generated') {
    throw new Error('Combat effects currently require generated assets in the first iteration.');
  }

  switch (asset.generator) {
    case 'pulse-release':
      return createPulseFrames('#f7caa4', '#d8643d');
    case 'impact-burst':
      return createImpactFrames('#ffe2b5', '#d85f31');
    case 'arrow-flight':
      return createArrowFrames('#f2d0a8', '#8a4026');
  }

  throw new Error(`Unsupported generated asset "${String(asset.generator)}".`);
}

function createEffect(input: {
  renderer: CanvasSpriteRenderer;
  frames: HTMLCanvasElement[];
  duration: number;
  scale: number;
}): AnimatedEffect {
  return {
    player: createAnimationPlayer({
      totalFrames: input.frames.length,
      duration: input.duration,
      loop: false,
    }),
    sequence: createFrameSequence({
      frames: input.frames,
    }),
    position: { x: -9999, y: -9999 },
    scale: input.scale,
  };
}

function drawEffect(
  renderer: CanvasSpriteRenderer,
  context: CanvasRenderingContext2D,
  effect: AnimatedEffect,
  snapshot: AnimationSnapshot,
) {
  if (snapshot.playbackState !== 'playing' && !snapshot.completed) {
    return;
  }

  renderer.draw(context, effect.sequence, {
    frameIndex: snapshot.frameIndex,
    position: effect.position,
    scale: effect.scale,
  });
}

function ensurePlaying(player: AnimationPlayer): AnimationSnapshot {
  const snapshot = player.getSnapshot();

  if (snapshot.playbackState !== 'playing') {
    player.reset();
    player.play();
    return player.getSnapshot();
  }

  return snapshot;
}

function createPulseFrames(innerColor: string, outerColor: string): HTMLCanvasElement[] {
  return Array.from({ length: 5 }, (_, index) => {
    const canvas = document.createElement('canvas');
    canvas.width = 72;
    canvas.height = 72;
    const context = canvas.getContext('2d');

    if (!context) {
      throw new Error('Canvas 2D context is not available for pulse frames.');
    }

    const radius = 10 + index * 6;
    const alpha = 0.55 - index * 0.08;

    context.fillStyle = `rgba(248, 212, 181, ${Math.max(0.18, alpha)})`;
    context.beginPath();
    context.arc(36, 36, radius, 0, Math.PI * 2);
    context.fill();

    context.strokeStyle = outerColor;
    context.lineWidth = 2.5;
    context.beginPath();
    context.arc(36, 36, radius + 5, 0, Math.PI * 2);
    context.stroke();

    context.fillStyle = innerColor;
    context.beginPath();
    context.arc(36, 36, 6, 0, Math.PI * 2);
    context.fill();

    return canvas;
  });
}

function createImpactFrames(innerColor: string, outerColor: string): HTMLCanvasElement[] {
  return Array.from({ length: 6 }, (_, index) => {
    const canvas = document.createElement('canvas');
    canvas.width = 96;
    canvas.height = 96;
    const context = canvas.getContext('2d');

    if (!context) {
      throw new Error('Canvas 2D context is not available for impact frames.');
    }

    const radius = 14 + index * 7;
    const alpha = 0.6 - index * 0.08;

    context.strokeStyle = outerColor;
    context.lineWidth = 3;
    context.beginPath();
    context.arc(48, 48, radius, 0, Math.PI * 2);
    context.stroke();

    context.fillStyle = `rgba(255, 226, 181, ${Math.max(0.12, alpha)})`;
    context.beginPath();
    context.arc(48, 48, 6 + index * 2, 0, Math.PI * 2);
    context.fill();

    for (let burst = 0; burst < 6; burst += 1) {
      const angle = (Math.PI * 2 * burst) / 6 + index * 0.08;
      context.beginPath();
      context.moveTo(48, 48);
      context.lineTo(48 + Math.cos(angle) * (radius + 10), 48 + Math.sin(angle) * (radius + 10));
      context.stroke();
    }

    return canvas;
  });
}

function createArrowFrames(headColor: string, shaftColor: string): HTMLCanvasElement[] {
  return Array.from({ length: 4 }, (_, index) => {
    const canvas = document.createElement('canvas');
    canvas.width = 72;
    canvas.height = 72;
    const context = canvas.getContext('2d');

    if (!context) {
      throw new Error('Canvas 2D context is not available for arrow frames.');
    }

    context.translate(36, 36);
    context.rotate(-Math.PI / 4 + index * 0.04);
    context.translate(-36, -36);

    context.strokeStyle = shaftColor;
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(18, 54);
    context.lineTo(52, 20);
    context.stroke();

    context.fillStyle = headColor;
    context.beginPath();
    context.moveTo(52, 20);
    context.lineTo(62, 18);
    context.lineTo(54, 28);
    context.closePath();
    context.fill();

    context.strokeStyle = headColor;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(20, 52);
    context.lineTo(14, 60);
    context.moveTo(20, 52);
    context.lineTo(12, 46);
    context.stroke();

    return canvas;
  });
}

function lerpPoint(from: Point, to: Point, progress: number): Point {
  const clampedProgress = Math.max(0, Math.min(1, progress));

  return {
    x: from.x + (to.x - from.x) * clampedProgress,
    y: from.y + (to.y - from.y) * clampedProgress,
  };
}
