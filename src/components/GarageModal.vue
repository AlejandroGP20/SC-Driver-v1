<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <h2 class="modal-title">SELECCIONA TU AUTO</h2>
      
      <div class="cars-grid">
        <div 
          v-for="car in cars" 
          :key="car.id"
          class="car-card"
          :class="{ selected: selectedCar === car.id }"
          @click="selectCar(car.id)"
        >
          <div class="car-icon">{{ car.icon }}</div>
          <h3 class="car-name">{{ car.name }}</h3>
          <p class="car-description">{{ car.description }}</p>
          
          <div class="car-stats">
            <div class="stat">
              <span class="stat-label">Velocidad</span>
              <div class="stat-bar">
                <div class="stat-fill" :style="{ width: car.speed + '%' }"></div>
              </div>
            </div>
            <div class="stat">
              <span class="stat-label">Aceleración</span>
              <div class="stat-bar">
                <div class="stat-fill" :style="{ width: car.acceleration + '%' }"></div>
              </div>
            </div>
            <div class="stat">
              <span class="stat-label">Manejo</span>
              <div class="stat-bar">
                <div class="stat-fill" :style="{ width: car.handling + '%' }"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="modal-buttons">
        <button class="modal-btn primary" @click="confirm" @mouseenter="playHover">SELECCIONAR</button>
        <button class="modal-btn" @click="close" @mouseenter="playHover">CANCELAR</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  selectedCar: String
})

const emit = defineEmits(['select', 'close'])

const selectedCar = ref(props.selectedCar || 'trufi')

let soundSystem = null

// Importar SoundSystem
import('../game/SoundSystem').then(module => {
  soundSystem = new module.SoundSystem()
  const savedOptions = localStorage.getItem('gameOptions')
  if (savedOptions) {
    const options = JSON.parse(savedOptions)
    soundSystem.setEnabled(options.sound)
  }
})

const cars = [
  {
    id: 'trufi',
    name: 'Trufi',
    icon: '🚐',
    speed: 60,
    acceleration: 50,
    handling: 70,
    description: 'Ideal para empezar, resistente y confiable',
    maxSpeed: 80,
    turnSpeed: 0.04
  },
  {
    id: 'taxi',
    name: 'Taxi',
    icon: '🚕',
    speed: 80,
    acceleration: 75,
    handling: 80,
    description: 'Rápido y ágil, perfecto para misiones de tiempo',
    maxSpeed: 120,
    turnSpeed: 0.05
  },
  {
    id: 'moto',
    name: 'Moto',
    icon: '🏍️',
    speed: 90,
    acceleration: 95,
    handling: 90,
    description: 'La más rápida, ideal para zigzaguear en el tráfico',
    maxSpeed: 150,
    turnSpeed: 0.06
  }
]

function selectCar(carId) {
  selectedCar.value = carId
  if (soundSystem) soundSystem.playCarSelect()
}

function confirm() {
  const car = cars.find(c => c.id === selectedCar.value)
  if (soundSystem) soundSystem.playButtonClick()
  emit('select', selectedCar.value, car)
}

function close() {
  if (soundSystem) soundSystem.playButtonClick()
  emit('close')
}

function playHover() {
  if (soundSystem) soundSystem.playButtonHover()
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0,0,0,0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  animation: fadeIn 0.3s ease;
}

.modal-content {
  background: linear-gradient(135deg, #2d3436 0%, #1a1a1a 100%);
  border-radius: 20px;
  padding: 40px;
  max-width: 900px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  animation: scaleIn 0.3s ease;
  border: 3px solid rgba(255, 179, 0, 0.5);
}

@keyframes scaleIn {
  from { transform: scale(0.9); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

.modal-title {
  font-size: 36px;
  color: #FFB300;
  text-align: center;
  margin-bottom: 30px;
  text-transform: uppercase;
  letter-spacing: 2px;
}

.cars-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.car-card {
  background: rgba(255,255,255,0.05);
  border: 3px solid rgba(255,255,255,0.2);
  border-radius: 15px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
}

.car-card:hover {
  transform: translateY(-5px);
  border-color: rgba(255, 179, 0, 0.5);
}

.car-card.selected {
  border-color: #FFB300;
  box-shadow: 0 0 20px rgba(255, 179, 0, 0.5);
  background: rgba(255, 179, 0, 0.1);
}

.car-icon {
  font-size: 64px;
  margin-bottom: 15px;
}

.car-name {
  font-size: 24px;
  color: white;
  margin-bottom: 10px;
}

.car-description {
  font-size: 14px;
  color: rgba(255,255,255,0.7);
  margin-bottom: 20px;
  min-height: 40px;
}

.car-stats {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.stat {
  text-align: left;
}

.stat-label {
  font-size: 12px;
  color: rgba(255,255,255,0.8);
  display: block;
  margin-bottom: 5px;
}

.stat-bar {
  width: 100%;
  height: 8px;
  background: rgba(255,255,255,0.2);
  border-radius: 4px;
  overflow: hidden;
}

.stat-fill {
  height: 100%;
  background: linear-gradient(90deg, #8BC34A 0%, #FFB300 100%);
  transition: width 0.3s ease;
}

.modal-buttons {
  display: flex;
  gap: 15px;
  justify-content: center;
}

.modal-btn {
  padding: 15px 40px;
  font-size: 18px;
  font-weight: bold;
  color: white;
  background: rgba(100, 181, 246, 0.9);
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
}

.modal-btn:hover {
  transform: scale(1.05);
}

.modal-btn.primary {
  background: linear-gradient(135deg, #FFB300 0%, #FF8F00 100%);
}
</style>
