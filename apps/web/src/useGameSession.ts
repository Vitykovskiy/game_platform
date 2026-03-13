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
    if (mode.value === 'menu') {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();

      if (mode.value === 'running') {
        pause();
        return;
      }

      resume();
      return;
    }

    if (mode.value === 'running') {
      runtime?.handleKey(event.key);
    }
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

    if (mode.value === 'running' && runtimeState.value.phase === 'completed') {
      return 'The scenario is complete. Exit to the menu or move on to the next gameplay task.';
    }

    return 'Type enemy names to kill them. Escape pauses the session.';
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
