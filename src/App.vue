<template>
  <div class="game-container">
    <GameCanvas />
  </div>
</template>

<script setup>
import GameCanvas from './components/GameCanvas.vue'
</script>

<style>
.game-container {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}
</style>
