export type RuntimePhase = 'idle' | 'booting' | 'simulating' | 'paused';

export type RuntimeSnapshot = {
  phase: RuntimePhase;
  tick: number;
  viewport: {
    width: number;
    height: number;
  };
};

export type GameRuntime = {
  start: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  dispose: () => void;
};

type RuntimeOptions = {
  host: HTMLDivElement;
  onStateChange: (snapshot: RuntimeSnapshot) => void;
};

const VIEWPORT_WIDTH = 960;
const VIEWPORT_HEIGHT = 640;

export function createInitialRuntimeSnapshot(): RuntimeSnapshot {
  return {
    phase: 'idle',
    tick: 0,
    viewport: {
      width: VIEWPORT_WIDTH,
      height: VIEWPORT_HEIGHT,
    },
  };
}

export function createGameRuntime(options: RuntimeOptions): GameRuntime {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error('Canvas 2D context is not available.');
  }

  canvas.width = VIEWPORT_WIDTH;
  canvas.height = VIEWPORT_HEIGHT;
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';

  options.host.replaceChildren(canvas);

  let frameId = 0;
  let tick = 0;
  let phase: RuntimePhase = 'idle';

  const publish = () => {
    options.onStateChange({
      phase,
      tick,
      viewport: {
        width: VIEWPORT_WIDTH,
        height: VIEWPORT_HEIGHT,
      },
    });
  };

  const draw = () => {
    const gradient = context.createLinearGradient(0, 0, 0, VIEWPORT_HEIGHT);
    gradient.addColorStop(0, '#2b1a17');
    gradient.addColorStop(1, '#0c1116');
    context.fillStyle = gradient;
    context.fillRect(0, 0, VIEWPORT_WIDTH, VIEWPORT_HEIGHT);

    context.strokeStyle = 'rgba(240, 213, 188, 0.08)';
    for (let column = 0; column < VIEWPORT_WIDTH; column += 64) {
      context.beginPath();
      context.moveTo(column, 0);
      context.lineTo(column, VIEWPORT_HEIGHT);
      context.stroke();
    }
    for (let row = 0; row < VIEWPORT_HEIGHT; row += 64) {
      context.beginPath();
      context.moveTo(0, row);
      context.lineTo(VIEWPORT_WIDTH, row);
      context.stroke();
    }

    const time = tick / 60;
    const beaconX = 480 + Math.cos(time) * 120;
    const beaconY = 330 + Math.sin(time * 1.4) * 72;

    context.fillStyle = '#f0d5bc';
    context.beginPath();
    context.arc(beaconX, beaconY, 20, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = '#f8f0e6';
    context.font = '24px Segoe UI';
    context.fillText('Runtime host active', 32, 44);
    context.font = '16px Segoe UI';
    context.fillStyle = 'rgba(248, 240, 230, 0.8)';
    context.fillText(`Phase: ${phase}`, 32, 74);
    context.fillText(`Tick: ${tick}`, 32, 98);
    context.fillText('Vue controls the shell. The engine owns the frame loop.', 32, 132);
  };

  const step = () => {
    if (phase !== 'simulating') {
      return;
    }

    tick += 1;
    draw();
    publish();
    frameId = requestAnimationFrame(step);
  };

  const start = () => {
    cancelAnimationFrame(frameId);
    phase = 'booting';
    tick = 0;
    draw();
    publish();
    phase = 'simulating';
    publish();
    frameId = requestAnimationFrame(step);
  };

  const pause = () => {
    if (phase !== 'simulating') {
      return;
    }

    cancelAnimationFrame(frameId);
    phase = 'paused';
    draw();
    publish();
  };

  const resume = () => {
    if (phase !== 'paused') {
      return;
    }

    phase = 'simulating';
    publish();
    frameId = requestAnimationFrame(step);
  };

  const stop = () => {
    cancelAnimationFrame(frameId);
    phase = 'idle';
    tick = 0;
    draw();
    publish();
  };

  const dispose = () => {
    cancelAnimationFrame(frameId);
    canvas.remove();
  };

  draw();
  publish();

  return {
    dispose,
    pause,
    resume,
    start,
    stop,
  };
}
