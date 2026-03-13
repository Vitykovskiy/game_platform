<script setup lang="ts">
import { computed } from 'vue';
import { useGameSession } from './useGameSession';
import GameViewport from './components/GameViewport.vue';

const session = useGameSession();

const isRunning = computed(() => session.mode.value === 'running');
</script>

<template>
  <main class="app-shell">
    <section class="hero-panel">
      <p class="eyebrow">Dark Fantasy Typing Action RPG</p>
      <h1>Game Platform</h1>
      <p class="summary">
        Vue owns menus and session state. The canvas runtime stays isolated behind a small adapter so
        gameplay systems can evolve without coupling them to the UI tree.
      </p>

      <div class="session-card" v-if="session.mode.value === 'menu'">
        <p class="card-label">Prototype Shell</p>
        <h2>Enter the first playable slice</h2>
        <p>
          This baseline starts the web shell, allocates the runtime host, and leaves gameplay logic to
          the engine package.
        </p>
        <div class="actions">
          <button class="primary-action" @click="session.start">Start Demo</button>
        </div>
      </div>

      <div class="session-card" v-else>
        <p class="card-label">Session Controls</p>
        <h2>{{ isRunning ? 'Runtime active' : 'Runtime paused' }}</h2>
        <p>{{ session.statusText.value }}</p>
        <div class="session-stats">
          <span>Scenario: {{ session.runtimeState.value.scenarioTitle }}</span>
          <span>Input: {{ session.runtimeState.value.currentInput || '...' }}</span>
          <span>Attack: {{ session.runtimeState.value.attackPhase }}</span>
          <span>
            Enemies: {{ session.runtimeState.value.enemiesRemaining }}/{{ session.runtimeState.value.totalEnemies }}
          </span>
          <span>Event: {{ session.runtimeState.value.lastEvent }}</span>
        </div>
        <div class="actions">
          <button class="primary-action" v-if="isRunning" @click="session.pause">Pause</button>
          <button class="primary-action" v-else @click="session.resume">Resume</button>
          <button class="secondary-action" @click="session.stop">Exit Session</button>
        </div>
      </div>
    </section>

    <section class="play-surface">
      <GameViewport
        :mode="session.mode.value"
        :runtime-state="session.runtimeState.value"
        @host-ready="session.attachHost"
      />

      <div class="pause-overlay" v-if="session.mode.value === 'paused'">
        <div class="overlay-card">
          <p class="card-label">Pause Menu</p>
          <h2>Session paused</h2>
          <p>The game runtime is suspended, but the host stays mounted and ready to resume.</p>
          <div class="actions">
            <button class="primary-action" @click="session.resume">Resume</button>
            <button class="secondary-action" @click="session.stop">Return to Menu</button>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>
