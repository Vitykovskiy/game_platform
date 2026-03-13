<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import type { RuntimeSnapshot } from '@game-platform/game-runtime';

const props = defineProps<{
  mode: 'menu' | 'running' | 'paused';
  runtimeState: RuntimeSnapshot;
}>();

const emit = defineEmits<{
  hostReady: [element: HTMLDivElement];
}>();

const hostRef = ref<HTMLDivElement | null>(null);

onMounted(() => {
  if (hostRef.value) {
    emit('hostReady', hostRef.value);
  }
});

watch(hostRef, (value) => {
  if (value) {
    emit('hostReady', value);
  }
});
</script>

<template>
  <div class="viewport-shell">
    <div class="hud-row">
      <span class="hud-pill">Mode: {{ props.mode }}</span>
      <span class="hud-pill">Phase: {{ props.runtimeState.phase }}</span>
      <span class="hud-pill">Ticks: {{ props.runtimeState.tick }}</span>
      <span class="hud-pill" v-if="props.runtimeState.matchedEnemyName">
        Target: {{ props.runtimeState.matchedEnemyName }}
      </span>
    </div>
    <div ref="hostRef" class="runtime-host"></div>
  </div>
</template>
