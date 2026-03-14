<template>
  <div class="menu-overlay" :class="{ visible: isVisible }">
    <div class="menu-background"></div>
    <div class="menu-content">
      <div class="logo-container">
        <h1 class="game-title">SANTA CRUZ</h1>
        <h1 class="game-title">CITY DRIVER</h1>
        <p class="game-subtitle">La Ciudad de los Anillos</p>
      </div>

      <div class="menu-buttons">
        <button class="menu-btn primary" @click="startGame" @mouseenter="playHover">
          <span class="btn-icon">🎮</span>
          INICIAR PARTIDA
        </button>
        <button class="menu-btn" @click="openGarage" @mouseenter="playHover">
          <span class="btn-icon">🚗</span>
          AUTOS
        </button>
        <button class="menu-btn" @click="openOptions" @mouseenter="playHover">
          <span class="btn-icon">⚙️</span>
          OPCIONES
        </button>
        <button class="menu-btn danger" @click="closeGame" @mouseenter="playHover">
          <span class="btn-icon">🚪</span>
          CERRAR JUEGO
        </button>
      </div>

      <div class="version">v1.0.0</div>
    </div>

    <!-- Modal de Garage -->
    <GarageModal 
      v-if="showGarage" 
      :selectedCar="selectedCar"
      @select="selectCar" 
      @close="showGarage = false" 
    />

    <!-- Modal de Opciones -->
    <OptionsModal 
      v-if="showOptions" 
      :options="gameOptions"
      @update="updateOptions"
      @close="showOptions = false" 
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import GarageModal from './GarageModal.vue'
import OptionsModal from './OptionsModal.vue'

const props = defineProps({
  isVisible: Boolean,
  isPaused: Boolean
})

const emit = defineEmits(['start', 'resume', 'selectCar', 'updateOptions'])

const showGarage = ref(false)
const showOptions = ref(false)
const selectedCar = ref('trufi')
const gameOptions = ref({
  sound: true,
  showRingNames: true,
  showAvenueNames: true
})

let soundSystem = null

onMounted(() => {
  // Cargar datos guardados
  const savedCar = localStorage.getItem('selectedCar')
  if (savedCar) selectedCar.value = savedCar

  const savedOptions = localStorage.getItem('gameOptions')
  if (savedOptions) gameOptions.value = JSON.parse(savedOptions)
  
  // Importar SoundSystem
  import('../game/SoundSystem').then(module => {
    soundSystem = new module.SoundSystem()
    soundSystem.setEnabled(gameOptions.value.sound)
  })
})

function startGame() {
  if (soundSystem) soundSystem.playButtonClick()
  emit('start', selectedCar.value)
}

function openGarage() {
  if (soundSystem) soundSystem.playButtonClick()
  setTimeout(() => {
    if (soundSystem) soundSystem.playModalOpen()
  }, 50)
  showGarage.value = true
}

function openOptions() {
  if (soundSystem) soundSystem.playButtonClick()
  setTimeout(() => {
    if (soundSystem) soundSystem.playModalOpen()
  }, 50)
  showOptions.value = true
}

function selectCar(car) {
  selectedCar.value = car
  localStorage.setItem('selectedCar', car)
  emit('selectCar', car)
  if (soundSystem) soundSystem.playModalClose()
  showGarage.value = false
}

function updateOptions(options) {
  gameOptions.value = options
  localStorage.setItem('gameOptions', JSON.stringify(options))
  if (soundSystem) {
    soundSystem.setEnabled(options.sound)
    soundSystem.playModalClose()
  }
  emit('updateOptions', options)
  showOptions.value = false
}

function closeGame() {
  if (soundSystem) soundSystem.playButtonClick()
  if (confirm('¿Estás seguro que deseas salir del juego?')) {
    window.close()
  }
}

function playHover() {
  if (soundSystem) soundSystem.playButtonHover()
}
</script>

<style scoped>
.menu-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 1000;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s ease;
}

.menu-overlay.visible {
  opacity: 1;
  pointer-events: all;
}

.menu-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #1a1a1a 0%, #2d3436 50%, #1a1a1a 100%);
  background-size: 400% 400%;
  animation: gradientShift 15s ease infinite;
}

@keyframes gradientShift {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

.menu-content {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 40px;
  animation: fadeIn 0.5s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.logo-container {
  text-align: center;
  animation: slideDown 0.6s ease;
}

@keyframes slideDown {
  from { opacity: 0; transform: translateY(-50px); }
  to { opacity: 1; transform: translateY(0); }
}

.game-title {
  font-size: 64px;
  font-weight: 900;
  color: #FFB300;
  text-shadow: 4px 4px 8px rgba(0,0,0,0.8);
  margin: 0;
  line-height: 1;
  letter-spacing: 2px;
}

.game-subtitle {
  font-size: 24px;
  color: #8BC34A;
  margin-top: 10px;
  font-style: italic;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.8);
}

.menu-buttons {
  display: flex;
  flex-direction: column;
  gap: 20px;
  animation: slideUp 0.6s ease 0.2s both;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(50px); }
  to { opacity: 1; transform: translateY(0); }
}

.menu-btn {
  min-width: 350px;
  padding: 18px 40px;
  font-size: 20px;
  font-weight: bold;
  color: white;
  background: rgba(100, 181, 246, 0.9);
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.menu-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 8px 20px rgba(0,0,0,0.5);
  border-color: rgba(255, 255, 255, 0.6);
}

.menu-btn.primary {
  background: linear-gradient(135deg, #FFB300 0%, #FF8F00 100%);
  font-size: 24px;
  padding: 22px 50px;
}

.menu-btn.danger {
  background: rgba(191, 54, 12, 0.9);
}

.btn-icon {
  font-size: 28px;
}

.version {
  position: absolute;
  bottom: 20px;
  left: 20px;
  color: rgba(255,255,255,0.5);
  font-size: 14px;
}

@media (max-width: 768px) {
  .game-title {
    font-size: 42px;
  }
  
  .game-subtitle {
    font-size: 18px;
  }
  
  .menu-btn {
    min-width: 280px;
    font-size: 16px;
    padding: 15px 30px;
  }
  
  .menu-btn.primary {
    font-size: 20px;
  }
}
</style>
