<template>
  <div class="canvas-wrapper">
    <canvas ref="canvas"></canvas>
    
    <!-- Menú Principal -->
    <MainMenu 
      :isVisible="showMenu"
      :isPaused="isPaused"
      @start="startGame"
      @selectCar="handleCarSelect"
      @updateOptions="handleOptionsUpdate"
    />

    <!-- HUD (solo visible cuando el juego está activo) -->
    <div class="hud" v-if="!showMenu">
      <div class="speed">{{ Math.round(Math.abs(speed)) }} km/h</div>
      <div class="location">{{ currentLocation }}</div>
      
      <!-- Tacómetro -->
      <div class="tachometer">
        <div class="rpm-label">RPM</div>
        <div class="rpm-bar">
          <div class="rpm-fill" :style="{ width: rpmPercentage + '%', backgroundColor: rpmColor }"></div>
        </div>
        <div class="rpm-value">{{ Math.round(rpm) }}</div>
      </div>
      
      <!-- Indicador de marcha -->
      <div class="gear-indicator" :class="{ reverse: currentGear === 'R' }">
        <div class="gear-label">MARCHA</div>
        <div class="gear-value">{{ currentGear }}</div>
      </div>
      
      <!-- Auto seleccionado -->
      <div class="car-info">
        <span class="car-icon">{{ selectedCarIcon }}</span>
        <span class="car-name">{{ selectedCarName }}</span>
      </div>
      
      <!-- Instrucciones -->
      <div class="instructions">
        <div>W: Acelerar | S: Retroceder/Frenar</div>
        <div>A/D: Girar | H: Bocina 📢</div>
        <div>ESPACIO: Cambiar marcha ↑</div>
        <div>R: Poner reversa (parado)</div>
        <div>ESC: Menú</div>
      </div>
    </div>

    <!-- Sistema de Misiones -->
    <MissionSystem 
      v-if="!showMenu && gameEngine"
      ref="missionSystem"
      :playerX="playerX"
      :playerY="playerY"
      :mapCenterX="mapCenterX"
      :mapCenterY="mapCenterY"
      @missionStart="handleMissionStart"
      @missionComplete="handleMissionComplete"
      @missionFail="handleMissionFail"
    />

    <!-- Controles móviles -->
    <div class="controls" v-if="isMobile && !showMenu">
      <div class="joystick" 
           @touchstart="handleJoystickStart"
           @touchmove="handleJoystickMove"
           @touchend="handleJoystickEnd">
        <div class="joystick-inner" :style="joystickStyle"></div>
      </div>
      <div class="mobile-buttons">
        <button class="btn-brake" @touchstart="brake = true" @touchend="brake = false">🛑</button>
        <button class="btn-gear" @click="shiftGear">⚙️</button>
        <button class="btn-reverse" @click="shiftReverse">R</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { GameEngine } from '../game/GameEngine'
import { SantaCruzMap } from '../game/SantaCruzMap'
import { SoundSystem } from '../game/SoundSystem'
import MainMenu from './MainMenu.vue'
import MissionSystem from './MissionSystem.vue'

const canvas = ref(null)
const speed = ref(0)
const rpm = ref(0)
const rpmPercentage = ref(0)
const rpmColor = ref('#27ae60')
const currentGear = ref('1')
const currentLocation = ref('Centro')
const isMobile = ref(false)
const joystickStyle = ref({ transform: 'translate(0, 0)' })
const brake = ref(false)
const showMenu = ref(true)
const isPaused = ref(false)
const selectedCarData = ref(null)
const selectedCarIcon = ref('🚐')
const selectedCarName = ref('Trufi')
const playerX = ref(0)
const playerY = ref(0)
const mapCenterX = ref(2000)
const mapCenterY = ref(2000)
const gameOptions = ref({
  sound: true,
  showRingNames: true,
  showAvenueNames: true
})
const missionSystem = ref(null)

let gameEngine = null
let animationId = null
let touchStartDistance = 0
let joystickOrigin = { x: 0, y: 0 }
let soundSystem = null

const carData = {
  trufi: { icon: '🚐', name: 'Trufi', maxSpeed: 80, turnSpeed: 0.04, type: 'trufi' },
  taxi: { icon: '🚕', name: 'Taxi', maxSpeed: 120, turnSpeed: 0.05, type: 'taxi' },
  moto: { icon: '🏍️', name: 'Moto', maxSpeed: 150, turnSpeed: 0.06, type: 'moto' }
}

onMounted(() => {
  isMobile.value = 'ontouchstart' in window
  
  const ctx = canvas.value.getContext('2d')
  canvas.value.width = window.innerWidth
  canvas.value.height = window.innerHeight
  
  // Inicializar sistema de sonido
  soundSystem = new SoundSystem()
  
  // Cargar opciones guardadas
  const savedOptions = localStorage.getItem('gameOptions')
  if (savedOptions) {
    gameOptions.value = JSON.parse(savedOptions)
    soundSystem.setEnabled(gameOptions.value.sound)
  }
  
  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('keyup', handleKeyUp)
  window.addEventListener('resize', handleResize)
  canvas.value.addEventListener('wheel', handleWheel, { passive: false })
})

onUnmounted(() => {
  if (animationId) cancelAnimationFrame(animationId)
  window.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('keyup', handleKeyUp)
  window.removeEventListener('resize', handleResize)
  if (canvas.value) {
    canvas.value.removeEventListener('wheel', handleWheel)
  }
  if (soundSystem) {
    soundSystem.destroy()
  }
})

function startGame(carId) {
  const car = carData[carId] || carData.trufi
  selectedCarData.value = car
  selectedCarIcon.value = car.icon
  selectedCarName.value = car.name
  
  if (!gameEngine) {
    const ctx = canvas.value.getContext('2d')
    const map = new SantaCruzMap()
    gameEngine = new GameEngine(ctx, map, car, soundSystem)
    mapCenterX.value = map.centerX
    mapCenterY.value = map.centerY
  } else {
    gameEngine.updateCarStats(car)
  }
  
  showMenu.value = false
  isPaused.value = false
  gameLoop()
}

function gameLoop() {
  if (isPaused.value || showMenu.value) return
  
  gameEngine.update()
  gameEngine.render(gameOptions.value)
  
  speed.value = gameEngine.player.speed
  rpm.value = gameEngine.player.rpm
  rpmPercentage.value = gameEngine.getRPMPercentage()
  rpmColor.value = gameEngine.getRPMColor()
  currentGear.value = gameEngine.getCurrentGearName()
  currentLocation.value = gameEngine.getCurrentLocation()
  playerX.value = gameEngine.player.x
  playerY.value = gameEngine.player.y
  
  animationId = requestAnimationFrame(gameLoop)
}

function handleKeyDown(e) {
  if (e.key === 'Escape') {
    e.preventDefault()
    showMenu.value = !showMenu.value
    isPaused.value = showMenu.value
    if (!showMenu.value) gameLoop()
    return
  }
  
  if (showMenu.value) return
  
  // Bocina con H
  if (e.key === 'h' || e.key === 'H') {
    e.preventDefault()
    if (soundSystem) {
      soundSystem.playHorn()
    }
    return
  }
  
  if (e.key === ' ') {
    e.preventDefault()
    gameEngine.changeGear()
  } else if (e.key === 'r' || e.key === 'R') {
    e.preventDefault()
    gameEngine.shiftToReverse()
  } else {
    gameEngine.handleInput(e.key, true)
  }
}

function handleKeyUp(e) {
  if (!gameEngine || showMenu.value) return
  gameEngine.handleInput(e.key, false)
}

function handleResize() {
  canvas.value.width = window.innerWidth
  canvas.value.height = window.innerHeight
}

function handleWheel(e) {
  if (!gameEngine || showMenu.value) return
  e.preventDefault()
  const delta = e.deltaY > 0 ? -0.1 : 0.1
  gameEngine.handleZoom(delta)
}

function handleCarSelect(carId, car) {
  selectedCarData.value = car
}

function handleOptionsUpdate(options) {
  gameOptions.value = options
  if (soundSystem) {
    soundSystem.setEnabled(options.sound)
  }
}

function handleMissionStart(mission) {
  if (gameEngine) {
    gameEngine.setMissionTarget(mission.targetX, mission.targetY)
  }
}

function handleMissionComplete(mission) {
  console.log('Misión completada:', mission)
  if (soundSystem) {
    soundSystem.playMissionComplete()
  }
}

function handleMissionFail(mission) {
  console.log('Misión fallida:', mission)
  if (soundSystem) {
    soundSystem.playMissionFail()
  }
}

function handleJoystickStart(e) {
  const touch = e.touches[0]
  joystickOrigin = { x: touch.clientX, y: touch.clientY }
}

function handleJoystickMove(e) {
  if (!gameEngine) return
  e.preventDefault()
  const touch = e.touches[0]
  const dx = touch.clientX - joystickOrigin.x
  const dy = touch.clientY - joystickOrigin.y
  
  const maxDistance = 50
  const distance = Math.min(Math.sqrt(dx * dx + dy * dy), maxDistance)
  const angle = Math.atan2(dy, dx)
  
  const x = Math.cos(angle) * distance
  const y = Math.sin(angle) * distance
  
  joystickStyle.value = { transform: `translate(${x}px, ${y}px)` }
  gameEngine.handleJoystick(angle, distance / maxDistance)
}

function handleJoystickEnd() {
  if (!gameEngine) return
  joystickStyle.value = { transform: 'translate(0, 0)' }
  gameEngine.handleJoystick(0, 0)
}

function shiftGear() {
  if (gameEngine) gameEngine.changeGear()
}

function shiftReverse() {
  if (gameEngine) gameEngine.shiftToReverse()
}
</script>

<style scoped>
.canvas-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
}

canvas {
  display: block;
  background: #1a1a1a;
}

.hud {
  position: absolute;
  top: 20px;
  left: 20px;
  color: white;
  font-weight: bold;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.8);
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.speed {
  font-size: 48px;
  margin-bottom: 5px;
  background: rgba(0,0,0,0.7);
  padding: 10px 20px;
  border-radius: 12px;
  border: 3px solid #27ae60;
}

.location {
  font-size: 16px;
  background: rgba(0,0,0,0.7);
  padding: 10px 15px;
  border-radius: 8px;
}

.tachometer {
  background: rgba(0,0,0,0.7);
  padding: 12px;
  border-radius: 8px;
  min-width: 200px;
}

.rpm-label {
  font-size: 12px;
  margin-bottom: 5px;
  opacity: 0.8;
}

.rpm-bar {
  width: 100%;
  height: 20px;
  background: rgba(255,255,255,0.2);
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 5px;
}

.rpm-fill {
  height: 100%;
  transition: width 0.1s, background-color 0.3s;
  border-radius: 10px;
}

.rpm-value {
  font-size: 14px;
  text-align: right;
}

.gear-indicator {
  background: rgba(0,0,0,0.7);
  padding: 15px 20px;
  border-radius: 8px;
  text-align: center;
  border: 3px solid #3498db;
}

.gear-indicator.reverse {
  border-color: #e74c3c;
  animation: pulse 0.5s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.gear-label {
  font-size: 12px;
  opacity: 0.8;
  margin-bottom: 5px;
}

.gear-value {
  font-size: 36px;
  font-weight: bold;
}

.instructions {
  background: rgba(0,0,0,0.6);
  padding: 10px;
  border-radius: 8px;
  font-size: 12px;
  line-height: 1.6;
}

.car-info {
  background: rgba(0,0,0,0.7);
  padding: 12px 18px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 10px;
  border: 2px solid #FFB300;
}

.car-icon {
  font-size: 32px;
}

.car-name {
  font-size: 18px;
  color: #FFB300;
  font-weight: bold;
}

.controls {
  position: absolute;
  bottom: 40px;
  width: 100%;
  display: flex;
  justify-content: space-between;
  padding: 0 40px;
}

.joystick {
  width: 120px;
  height: 120px;
  background: rgba(255,255,255,0.2);
  border: 3px solid rgba(255,255,255,0.5);
  border-radius: 50%;
  position: relative;
  touch-action: none;
}

.joystick-inner {
  width: 50px;
  height: 50px;
  background: rgba(255,255,255,0.8);
  border-radius: 50%;
  position: absolute;
  top: 50%;
  left: 50%;
  margin: -25px 0 0 -25px;
  transition: transform 0.1s;
}

.mobile-buttons {
  display: flex;
  gap: 15px;
  align-items: center;
}

.btn-brake, .btn-gear, .btn-reverse {
  width: 70px;
  height: 70px;
  border: 3px solid rgba(255,255,255,0.8);
  border-radius: 50%;
  font-size: 28px;
  cursor: pointer;
  touch-action: none;
  font-weight: bold;
}

.btn-brake {
  background: rgba(255,0,0,0.7);
}

.btn-brake:active {
  background: rgba(255,0,0,0.9);
}

.btn-gear {
  background: rgba(52,152,219,0.7);
}

.btn-gear:active {
  background: rgba(52,152,219,0.9);
}

.btn-reverse {
  background: rgba(231,76,60,0.7);
  color: white;
}

.btn-reverse:active {
  background: rgba(231,76,60,0.9);
}
</style>
