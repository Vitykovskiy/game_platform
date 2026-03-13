export type RuntimePhase = 'idle' | 'booting' | 'simulating' | 'paused' | 'completed';

export type EnemySnapshot = {
  id: string;
  name: string;
  progress: number;
  isAlive: boolean;
};

export type RuntimeSnapshot = {
  phase: RuntimePhase;
  tick: number;
  currentInput: string;
  matchedEnemyName: string | null;
  enemiesRemaining: number;
  totalEnemies: number;
  scenarioTitle: string;
  viewport: {
    width: number;
    height: number;
  };
  enemies: EnemySnapshot[];
};

export type GameRuntime = {
  start: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  handleKey: (key: string) => void;
  dispose: () => void;
};

type RuntimeOptions = {
  host: HTMLDivElement;
  onStateChange: (snapshot: RuntimeSnapshot) => void;
};

type EnemyState = {
  id: string;
  name: string;
  x: number;
  y: number;
  radius: number;
  speed: number;
  isAlive: boolean;
  impactFlash: number;
};

type ScenarioState = {
  title: string;
  enemies: EnemyState[];
};

const VIEWPORT_WIDTH = 960;
const VIEWPORT_HEIGHT = 640;
const PLAYER_POSITION = { x: 480, y: 500 };
const PLAYER_RADIUS = 28;

const SAMPLE_SCENARIO: ScenarioState = {
  title: 'Crypt Gate',
  enemies: [
    { id: 'ghoul-1', name: 'ghoul', x: 120, y: 90, radius: 26, speed: 0.95, isAlive: true, impactFlash: 0 },
    { id: 'wretch-1', name: 'wretch', x: 820, y: 110, radius: 24, speed: 1.05, isAlive: true, impactFlash: 0 },
    { id: 'shade-1', name: 'shade', x: 180, y: 250, radius: 22, speed: 1.2, isAlive: true, impactFlash: 0 },
    { id: 'reaver-1', name: 'reaver', x: 760, y: 210, radius: 28, speed: 0.8, isAlive: true, impactFlash: 0 },
  ],
};

export function createInitialRuntimeSnapshot(): RuntimeSnapshot {
  return {
    phase: 'idle',
    tick: 0,
    currentInput: '',
    matchedEnemyName: null,
    enemiesRemaining: SAMPLE_SCENARIO.enemies.length,
    totalEnemies: SAMPLE_SCENARIO.enemies.length,
    scenarioTitle: SAMPLE_SCENARIO.title,
    viewport: {
      width: VIEWPORT_WIDTH,
      height: VIEWPORT_HEIGHT,
    },
    enemies: SAMPLE_SCENARIO.enemies.map((enemy) => ({
      id: enemy.id,
      isAlive: enemy.isAlive,
      name: enemy.name,
      progress: 0,
    })),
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
  let currentInput = '';
  let scenario = cloneScenario(SAMPLE_SCENARIO);

  const publish = () => {
    const matchedEnemy = findMatchedEnemy(scenario.enemies, currentInput);

    options.onStateChange({
      phase,
      tick,
      currentInput,
      matchedEnemyName: matchedEnemy?.name ?? null,
      enemiesRemaining: scenario.enemies.filter((enemy) => enemy.isAlive).length,
      totalEnemies: scenario.enemies.length,
      scenarioTitle: scenario.title,
      viewport: {
        width: VIEWPORT_WIDTH,
        height: VIEWPORT_HEIGHT,
      },
      enemies: scenario.enemies.map((enemy) => ({
        id: enemy.id,
        isAlive: enemy.isAlive,
        name: enemy.name,
        progress: distanceToPlayer(enemy) / 560,
      })),
    });
  };

  const drawFloor = () => {
    const gradient = context.createLinearGradient(0, 0, 0, VIEWPORT_HEIGHT);
    gradient.addColorStop(0, '#20110f');
    gradient.addColorStop(1, '#0b1217');
    context.fillStyle = gradient;
    context.fillRect(0, 0, VIEWPORT_WIDTH, VIEWPORT_HEIGHT);

    context.strokeStyle = 'rgba(240, 213, 188, 0.06)';
    for (let column = -VIEWPORT_HEIGHT; column < VIEWPORT_WIDTH + VIEWPORT_HEIGHT; column += 64) {
      context.beginPath();
      context.moveTo(column, 0);
      context.lineTo(column + VIEWPORT_HEIGHT, VIEWPORT_HEIGHT);
      context.stroke();
    }
    for (let column = VIEWPORT_WIDTH + VIEWPORT_HEIGHT; column > -VIEWPORT_HEIGHT; column -= 64) {
      context.beginPath();
      context.moveTo(column, 0);
      context.lineTo(column - VIEWPORT_HEIGHT, VIEWPORT_HEIGHT);
      context.stroke();
    }
  };

  const drawPlayer = () => {
    context.fillStyle = '#f0d5bc';
    context.beginPath();
    context.arc(PLAYER_POSITION.x, PLAYER_POSITION.y, PLAYER_RADIUS, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = 'rgba(240, 213, 188, 0.18)';
    context.beginPath();
    context.arc(PLAYER_POSITION.x, PLAYER_POSITION.y, PLAYER_RADIUS + 38, 0, Math.PI * 2);
    context.fill();
  };

  const drawEnemy = (enemy: EnemyState) => {
    const matchingEnemy = findMatchedEnemy(scenario.enemies, currentInput);
    const isMatch = matchingEnemy?.id === enemy.id && currentInput.length > 0;

    context.fillStyle = enemy.impactFlash > 0
      ? `rgba(255, 217, 184, ${enemy.impactFlash})`
      : isMatch
        ? '#d76f4d'
        : '#7f4031';
    context.beginPath();
    context.arc(enemy.x, enemy.y, enemy.radius, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = '#f8f0e6';
    context.font = '16px Segoe UI';
    context.textAlign = 'center';
    context.fillText(enemy.name, enemy.x, enemy.y - enemy.radius - 18);

    if (isMatch) {
      context.fillStyle = 'rgba(215, 111, 77, 0.2)';
      context.beginPath();
      context.arc(enemy.x, enemy.y, enemy.radius + 20, 0, Math.PI * 2);
      context.fill();
    }
  };

  const drawHud = () => {
    context.textAlign = 'left';
    context.fillStyle = '#f8f0e6';
    context.font = '24px Segoe UI';
    context.fillText(scenario.title, 28, 42);

    context.font = '16px Segoe UI';
    context.fillStyle = 'rgba(248, 240, 230, 0.85)';
    context.fillText(`Enemies remaining: ${scenario.enemies.filter((enemy) => enemy.isAlive).length}`, 28, 72);
    context.fillText(`Input: ${currentInput || '...'}`, 28, 96);

    if (phase === 'completed') {
      context.fillStyle = '#f0d5bc';
      context.font = '42px Segoe UI';
      context.fillText('Scenario cleared', 344, 100);
    }
  };

  const draw = () => {
    drawFloor();
    drawPlayer();

    for (const enemy of scenario.enemies.filter((candidate) => candidate.isAlive)) {
      drawEnemy(enemy);
    }

    drawHud();
  };

  const updateSimulation = () => {
    for (const enemy of scenario.enemies) {
      if (!enemy.isAlive) {
        continue;
      }

      const vectorX = PLAYER_POSITION.x - enemy.x;
      const vectorY = PLAYER_POSITION.y - enemy.y;
      const distance = Math.max(1, Math.hypot(vectorX, vectorY));
      const desiredDistance = PLAYER_RADIUS + enemy.radius + 16;

      if (distance > desiredDistance) {
        enemy.x += (vectorX / distance) * enemy.speed;
        enemy.y += (vectorY / distance) * enemy.speed;
      }

      enemy.impactFlash = Math.max(0, enemy.impactFlash - 0.04);
    }

    if (scenario.enemies.every((enemy) => !enemy.isAlive)) {
      phase = 'completed';
      cancelAnimationFrame(frameId);
    }
  };

  const step = () => {
    if (phase !== 'simulating') {
      return;
    }

    tick += 1;
    updateSimulation();
    draw();
    publish();

    if (phase === 'simulating') {
      frameId = requestAnimationFrame(step);
    }
  };

  const start = () => {
    cancelAnimationFrame(frameId);
    scenario = cloneScenario(SAMPLE_SCENARIO);
    phase = 'booting';
    tick = 0;
    currentInput = '';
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
    scenario = cloneScenario(SAMPLE_SCENARIO);
    phase = 'idle';
    tick = 0;
    currentInput = '';
    draw();
    publish();
  };

  const handleKey = (key: string) => {
    if (phase !== 'simulating' && phase !== 'completed') {
      return;
    }

    if (phase === 'completed') {
      return;
    }

    if (key === 'Backspace') {
      currentInput = currentInput.slice(0, -1);
      draw();
      publish();
      return;
    }

    if (!/^[a-z]$/i.test(key)) {
      return;
    }

    const nextInput = `${currentInput}${key.toLowerCase()}`;
    const matchedEnemy = findMatchedEnemy(scenario.enemies, nextInput);

    if (!matchedEnemy) {
      currentInput = '';
      draw();
      publish();
      return;
    }

    currentInput = nextInput;

    if (matchedEnemy.name === currentInput) {
      matchedEnemy.isAlive = false;
      matchedEnemy.impactFlash = 1;
      currentInput = '';
    }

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
    handleKey,
    pause,
    resume,
    start,
    stop,
  };
}

function cloneScenario(source: ScenarioState): ScenarioState {
  return {
    title: source.title,
    enemies: source.enemies.map((enemy) => ({ ...enemy })),
  };
}

function distanceToPlayer(enemy: EnemyState): number {
  return Math.hypot(PLAYER_POSITION.x - enemy.x, PLAYER_POSITION.y - enemy.y);
}

function findMatchedEnemy(enemies: EnemyState[], input: string): EnemyState | undefined {
  if (!input) {
    return undefined;
  }

  return enemies.find((enemy) => enemy.isAlive && enemy.name.startsWith(input));
}
