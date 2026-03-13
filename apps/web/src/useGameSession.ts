import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import {
  createGameRuntime,
  createInitialRuntimeSnapshot,
  type GameRuntime,
  type RuntimeSnapshot,
} from '@game-platform/game-runtime';

type SessionMode = 'menu' | 'running' | 'paused';

export function useGameSession() {
  const mode = ref<SessionMode>('menu');
  const runtimeState = ref<RuntimeSnapshot>(createInitialRuntimeSnapshot());

  let hostElement: HTMLDivElement | null = null;
  let runtime: GameRuntime | null = null;

  const ensureRuntime = () => {
    if (!hostElement || runtime) {
      return;
    }

    runtime = createGameRuntime({
      host: hostElement,
      onStateChange(nextState) {
        runtimeState.value = nextState;
      },
    });
  };

  const attachHost = (element: HTMLDivElement) => {
    if (hostElement === element) {
      return;
    }

    hostElement = element;
    ensureRuntime();

    if (mode.value === 'running') {
      runtime?.start();
    }
  };

  const start = () => {
    ensureRuntime();
    runtime?.start();
    mode.value = 'running';
  };

  const pause = () => {
    runtime?.pause();
    mode.value = 'paused';
  };

  const resume = () => {
    runtime?.resume();
    mode.value = 'running';
  };

  const stop = () => {
    runtime?.stop();
    runtimeState.value = createInitialRuntimeSnapshot();
    mode.value = 'menu';
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || mode.value === 'menu') {
      return;
    }

    event.preventDefault();

    if (mode.value === 'running') {
      pause();
      return;
    }

    resume();
  };

  onMounted(() => {
    window.addEventListener('keydown', onKeydown);
  });

  onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKeydown);
    runtime?.dispose();
  });

  const statusText = computed(() => {
    if (mode.value === 'menu') {
      return 'The shell is idle and ready to start a new gameplay session.';
    }

    if (mode.value === 'paused') {
      return 'Press Escape or Resume to continue from the current host state.';
    }

    return 'The runtime owns the frame loop while Vue stays responsible for shell controls.';
  });

  return {
    attachHost,
    mode,
    pause,
    resume,
    runtimeState,
    start,
    statusText,
    stop,
  };
}
