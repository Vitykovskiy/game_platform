import { resolveContentSet, sampleContentSet, type ResolvedContent, type ScenarioDefinition } from '@game-platform/content-config';
import { createCombatEffectsAdapter } from './combat-effects';
import { createSoundScheduler } from './sound';

export type RuntimePhase = 'idle' | 'booting' | 'simulating' | 'paused' | 'completed';
export type AttackPhase = 'idle' | 'windup' | 'release' | 'impact' | 'recover';

export type EnemySnapshot = {
  id: string;
  name: string;
  progress: number;
  isAlive: boolean;
};

export type RuntimeSnapshot = {
  phase: RuntimePhase;
  attackPhase: AttackPhase;
  tick: number;
  currentInput: string;
  matchedEnemyName: string | null;
  enemiesRemaining: number;
  totalEnemies: number;
  scenarioTitle: string;
  lastEvent: string;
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
  content?: ResolvedContent;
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
  isTargeted: boolean;
};

type ScenarioState = {
  id: string;
  title: string;
  viewport: {
    width: number;
    height: number;
  };
  player: {
    x: number;
    y: number;
    radius: number;
  };
  attackTimeline: AttackTimelineState;
  enemies: EnemyState[];
};

type AttackTimelineState = {
  windupMs: number;
  releaseMs: number;
  impactMs: number;
  recoverMs: number;
};

const DEFAULT_ATTACK_TIMELINE: AttackTimelineState = {
  windupMs: 180,
  releaseMs: 320,
  impactMs: 520,
  recoverMs: 700,
};

const DEFAULT_CONTENT = resolveContentSet(sampleContentSet, 'crypt-gate');
const DEFAULT_SCENARIO = mapScenarioDefinition(DEFAULT_CONTENT.scenario);

type ActiveAttack = {
  targetId: string;
  elapsedMs: number;
  phase: AttackPhase;
  releaseTriggered: boolean;
  impactTriggered: boolean;
};

export function createInitialRuntimeSnapshot(): RuntimeSnapshot {
  return {
    phase: 'idle',
    attackPhase: 'idle',
    tick: 0,
    currentInput: '',
    matchedEnemyName: null,
    enemiesRemaining: DEFAULT_SCENARIO.enemies.length,
    totalEnemies: DEFAULT_SCENARIO.enemies.length,
    scenarioTitle: DEFAULT_SCENARIO.title,
    lastEvent: 'Runtime idle',
    viewport: {
      width: DEFAULT_SCENARIO.viewport.width,
      height: DEFAULT_SCENARIO.viewport.height,
    },
    enemies: DEFAULT_SCENARIO.enemies.map((enemy) => ({
      id: enemy.id,
      isAlive: enemy.isAlive,
      name: enemy.name,
      progress: 0,
    })),
  };
}

export function createGameRuntime(options: RuntimeOptions): GameRuntime {
  const resolvedContent = options.content ?? DEFAULT_CONTENT;
  const baseScenario = mapScenarioDefinition(resolvedContent.scenario);
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error('Canvas 2D context is not available.');
  }

  canvas.width = baseScenario.viewport.width;
  canvas.height = baseScenario.viewport.height;
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';

  options.host.replaceChildren(canvas);

  let frameId = 0;
  let tick = 0;
  let phase: RuntimePhase = 'idle';
  let attackPhase: AttackPhase = 'idle';
  let currentInput = '';
  let lastEvent = 'Runtime ready';
  let scenario = cloneScenario(baseScenario);
  let activeAttack: ActiveAttack | null = null;
  let lastFrameTime = 0;
  const soundScheduler = createSoundScheduler();
  const effectsAdapter = createCombatEffectsAdapter(resolvedContent);

  const publish = () => {
    const matchedEnemy = findMatchedEnemy(scenario.enemies, currentInput);

    options.onStateChange({
      phase,
      attackPhase,
      tick,
      currentInput,
      matchedEnemyName: matchedEnemy?.name ?? null,
      enemiesRemaining: scenario.enemies.filter((enemy) => enemy.isAlive).length,
      totalEnemies: scenario.enemies.length,
      scenarioTitle: scenario.title,
      lastEvent,
      viewport: {
        width: scenario.viewport.width,
        height: scenario.viewport.height,
      },
      enemies: scenario.enemies.map((enemy) => ({
        id: enemy.id,
        isAlive: enemy.isAlive,
        name: enemy.name,
        progress: distanceToPlayer(enemy, scenario.player) / 560,
      })),
    });
  };

  const drawFloor = () => {
    const gradient = context.createLinearGradient(0, 0, 0, scenario.viewport.height);
    gradient.addColorStop(0, '#20110f');
    gradient.addColorStop(1, '#0b1217');
    context.fillStyle = gradient;
    context.fillRect(0, 0, scenario.viewport.width, scenario.viewport.height);

    context.strokeStyle = 'rgba(240, 213, 188, 0.06)';
    for (let column = -scenario.viewport.height; column < scenario.viewport.width + scenario.viewport.height; column += 64) {
      context.beginPath();
      context.moveTo(column, 0);
      context.lineTo(column + scenario.viewport.height, scenario.viewport.height);
      context.stroke();
    }
    for (let column = scenario.viewport.width + scenario.viewport.height; column > -scenario.viewport.height; column -= 64) {
      context.beginPath();
      context.moveTo(column, 0);
      context.lineTo(column - scenario.viewport.height, scenario.viewport.height);
      context.stroke();
    }
  };

  const drawPlayer = () => {
    context.fillStyle = '#f0d5bc';
    context.beginPath();
    context.arc(scenario.player.x, scenario.player.y, scenario.player.radius, 0, Math.PI * 2);
    context.fill();

    if (attackPhase === 'windup' || attackPhase === 'release') {
      context.strokeStyle = 'rgba(247, 202, 164, 0.65)';
      context.lineWidth = 3;
      context.beginPath();
      context.arc(scenario.player.x, scenario.player.y, scenario.player.radius + 20, 0, Math.PI * 2);
      context.stroke();
    }

    context.fillStyle = 'rgba(240, 213, 188, 0.18)';
    context.beginPath();
    context.arc(scenario.player.x, scenario.player.y, scenario.player.radius + 38, 0, Math.PI * 2);
    context.fill();
  };

  const drawEnemy = (enemy: EnemyState) => {
    const matchingEnemy = findMatchedEnemy(scenario.enemies, currentInput);
    const isMatch = (matchingEnemy?.id === enemy.id && currentInput.length > 0) || enemy.isTargeted;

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
    context.fillText(`Attack phase: ${attackPhase}`, 28, 120);
    context.fillText(lastEvent, 28, 144);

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

    effectsAdapter.draw(context, resolveArrowFlight(scenario, activeAttack));
    drawHud();
  };

  const updateSimulation = (deltaMs: number) => {
    for (const enemy of scenario.enemies) {
      if (!enemy.isAlive) {
        continue;
      }

      const vectorY = scenario.player.y - enemy.y;
      const vectorX = scenario.player.x - enemy.x;
      const distance = Math.max(1, Math.hypot(vectorX, vectorY));
      const desiredDistance = scenario.player.radius + enemy.radius + 16;

      if (distance > desiredDistance) {
        enemy.x += (vectorX / distance) * enemy.speed;
        enemy.y += (vectorY / distance) * enemy.speed;
      }

      enemy.impactFlash = Math.max(0, enemy.impactFlash - 0.04);
    }

    effectsAdapter.update(deltaMs);
    updateAttack(deltaMs);

    if (scenario.enemies.every((enemy) => !enemy.isAlive)) {
      phase = 'completed';
      attackPhase = 'idle';
      lastEvent = 'Scenario completed';
      cancelAnimationFrame(frameId);
    }
  };

  const step = (timestamp: number) => {
    if (phase !== 'simulating') {
      return;
    }

    const deltaMs = lastFrameTime === 0 ? 16.67 : timestamp - lastFrameTime;
    lastFrameTime = timestamp;
    tick += 1;
    updateSimulation(deltaMs);
    draw();
    publish();

    if (phase === 'simulating') {
      frameId = requestAnimationFrame(step);
    }
  };

  const start = () => {
    cancelAnimationFrame(frameId);
    scenario = cloneScenario(baseScenario);
    phase = 'booting';
    attackPhase = 'idle';
    tick = 0;
    currentInput = '';
    activeAttack = null;
    lastEvent = 'Scenario booting';
    lastFrameTime = 0;
    draw();
    publish();
    phase = 'simulating';
    lastEvent = 'Scenario started';
    publish();
    frameId = requestAnimationFrame(step);
  };

  const pause = () => {
    if (phase !== 'simulating') {
      return;
    }

    cancelAnimationFrame(frameId);
    phase = 'paused';
    lastEvent = 'Scenario paused';
    draw();
    publish();
  };

  const resume = () => {
    if (phase !== 'paused') {
      return;
    }

    phase = 'simulating';
    lastEvent = 'Scenario resumed';
    publish();
    frameId = requestAnimationFrame(step);
  };

  const stop = () => {
    cancelAnimationFrame(frameId);
    scenario = cloneScenario(baseScenario);
    phase = 'idle';
    attackPhase = 'idle';
    tick = 0;
    currentInput = '';
    activeAttack = null;
    lastEvent = 'Runtime idle';
    lastFrameTime = 0;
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

    if (activeAttack) {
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
      beginAttack(matchedEnemy);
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

  function beginAttack(targetEnemy: EnemyState) {
    for (const enemy of scenario.enemies) {
      enemy.isTargeted = enemy.id === targetEnemy.id;
    }

    activeAttack = {
      targetId: targetEnemy.id,
      elapsedMs: 0,
      phase: 'windup',
      releaseTriggered: false,
      impactTriggered: false,
    };
    attackPhase = 'windup';
    lastEvent = `Windup: ${targetEnemy.name}`;
    soundScheduler.playPhase('windup');
  }

  function updateAttack(deltaMs: number) {
    if (!activeAttack) {
      if (attackPhase !== 'idle') {
        attackPhase = 'idle';
      }
      return;
    }

    activeAttack.elapsedMs += deltaMs;

    const targetEnemy = scenario.enemies.find((enemy) => enemy.id === activeAttack?.targetId && enemy.isAlive);

    if (!targetEnemy) {
      resetAttackState();
      return;
    }

    if (activeAttack.elapsedMs >= scenario.attackTimeline.releaseMs && !activeAttack.releaseTriggered) {
      activeAttack.releaseTriggered = true;
      activeAttack.phase = 'release';
      attackPhase = 'release';
      lastEvent = `Release: ${targetEnemy.name}`;
      soundScheduler.playPhase('release');
      effectsAdapter.playRelease({ x: scenario.player.x, y: scenario.player.y - 16 });
    }

    if (activeAttack.elapsedMs >= scenario.attackTimeline.impactMs && !activeAttack.impactTriggered) {
      activeAttack.impactTriggered = true;
      activeAttack.phase = 'impact';
      attackPhase = 'impact';
      targetEnemy.isAlive = false;
      targetEnemy.impactFlash = 1;
      targetEnemy.isTargeted = false;
      lastEvent = `Impact: ${targetEnemy.name}`;
      soundScheduler.playPhase('impact');
      effectsAdapter.playImpact({ x: targetEnemy.x, y: targetEnemy.y });
    }

    if (activeAttack.elapsedMs >= scenario.attackTimeline.windupMs && !activeAttack.releaseTriggered) {
      attackPhase = 'windup';
    } else if (activeAttack.elapsedMs < scenario.attackTimeline.impactMs) {
      attackPhase = 'release';
    } else if (activeAttack.elapsedMs < scenario.attackTimeline.recoverMs) {
      attackPhase = 'recover';
      lastEvent = 'Recover';
    } else {
      resetAttackState();
    }
  }

  function resetAttackState() {
    for (const enemy of scenario.enemies) {
      enemy.isTargeted = false;
    }

    activeAttack = null;
    attackPhase = 'idle';
    lastEvent = phase === 'completed' ? 'Scenario completed' : 'Awaiting input';
  }
}

function cloneScenario(source: ScenarioState): ScenarioState {
  return {
    id: source.id,
    title: source.title,
    viewport: { ...source.viewport },
    player: { ...source.player },
    attackTimeline: { ...source.attackTimeline },
    enemies: source.enemies.map((enemy) => ({ ...enemy })),
  };
}

function distanceToPlayer(enemy: EnemyState, player: ScenarioState['player']): number {
  return Math.hypot(player.x - enemy.x, player.y - enemy.y);
}

function findMatchedEnemy(enemies: EnemyState[], input: string): EnemyState | undefined {
  if (!input) {
    return undefined;
  }

  return enemies.find((enemy) => enemy.isAlive && enemy.name.startsWith(input));
}

function resolveArrowFlight(scenario: ScenarioState, attack: ActiveAttack | null) {
  if (!attack || attack.phase === 'windup' || attack.phase === 'recover') {
    return null;
  }

  const targetEnemy = scenario.enemies.find((enemy: EnemyState) => enemy.id === attack.targetId && enemy.isAlive);

  if (!targetEnemy) {
    return null;
  }

  const releaseWindow = scenario.attackTimeline.impactMs - scenario.attackTimeline.releaseMs;
  const progress = (attack.elapsedMs - scenario.attackTimeline.releaseMs) / releaseWindow;

  return {
    from: { x: scenario.player.x, y: scenario.player.y - 14 },
    to: { x: targetEnemy.x, y: targetEnemy.y },
    progress,
  };
}

function mapScenarioDefinition(definition: ScenarioDefinition): ScenarioState {
  return {
    id: definition.id,
    title: definition.title,
    viewport: definition.viewport,
    player: {
      x: definition.player.spawn.x,
      y: definition.player.spawn.y,
      radius: definition.player.radius,
    },
    attackTimeline: {
      windupMs: definition.attack.timeline.windupMs ?? DEFAULT_ATTACK_TIMELINE.windupMs,
      releaseMs: definition.attack.timeline.releaseMs ?? DEFAULT_ATTACK_TIMELINE.releaseMs,
      impactMs: definition.attack.timeline.impactMs ?? DEFAULT_ATTACK_TIMELINE.impactMs,
      recoverMs: definition.attack.timeline.recoverMs ?? DEFAULT_ATTACK_TIMELINE.recoverMs,
    },
    enemies: definition.enemies.map((enemy) => ({
      id: enemy.id,
      name: enemy.name,
      x: enemy.spawn.x,
      y: enemy.spawn.y,
      radius: enemy.radius,
      speed: enemy.speed,
      isAlive: true,
      impactFlash: 0,
      isTargeted: false,
    })),
  };
}
