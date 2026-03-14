<template>
  <div class="mission-container">
    <!-- Botón de misión -->
    <button 
      v-if="!activeMission" 
      class="mission-btn" 
      @click="startMission"
    >
      📋 MISIÓN
    </button>

    <!-- Panel de misión activa -->
    <div v-if="activeMission" class="mission-panel">
      <div class="mission-header">
        <h3>🎯 MISIÓN ACTIVA</h3>
        <button class="mission-cancel" @click="cancelMission">✖</button>
      </div>
      
      <div class="mission-info">
        <p class="mission-objective">{{ activeMission.description }}</p>
        <div class="mission-stats">
          <div class="mission-stat">
            <span class="stat-icon">📍</span>
            <span>{{ Math.round(distanceToTarget) }}m</span>
          </div>
          <div class="mission-stat" v-if="activeMission.timeLimit">
            <span class="stat-icon">⏱️</span>
            <span>{{ formatTime(timeRemaining) }}</span>
          </div>
          <div class="mission-stat">
            <span class="stat-icon">💰</span>
            <span>{{ activeMission.reward }} Bs</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Mensaje de resultado -->
    <div v-if="missionResult" class="mission-result" :class="missionResult.type">
      <h2>{{ missionResult.title }}</h2>
      <p>{{ missionResult.message }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  playerX: Number,
  playerY: Number,
  mapCenterX: Number,
  mapCenterY: Number
})

const emit = defineEmits(['missionStart', 'missionComplete', 'missionFail'])

const activeMission = ref(null)
const missionResult = ref(null)
const timeRemaining = ref(0)
let timerInterval = null

const distanceToTarget = computed(() => {
  if (!activeMission.value) return 0
  const dx = props.playerX - activeMission.value.targetX
  const dy = props.playerY - activeMission.value.targetY
  return Math.sqrt(dx * dx + dy * dy)
})

watch(distanceToTarget, (distance) => {
  if (activeMission.value && distance < 50) {
    completeMission()
  }
})

function startMission() {
  // Generar punto de destino aleatorio
  const angle = Math.random() * Math.PI * 2
  const distance = 800 + Math.random() * 1200
  
  const targetX = props.mapCenterX + Math.cos(angle) * distance
  const targetY = props.mapCenterY + Math.sin(angle) * distance
  
  activeMission.value = {
    id: Date.now(),
    description: 'Conduce hasta el punto de destino',
    targetX,
    targetY,
    reward: 500,
    timeLimit: 300, // 5 minutos
    startTime: Date.now()
  }
  
  timeRemaining.value = activeMission.value.timeLimit
  
  // Iniciar temporizador
  timerInterval = setInterval(() => {
    timeRemaining.value--
    if (timeRemaining.value <= 0) {
      failMission('Tiempo agotado')
    }
  }, 1000)
  
  emit('missionStart', activeMission.value)
}

function completeMission() {
  if (!activeMission.value) return
  
  clearInterval(timerInterval)
  
  missionResult.value = {
    type: 'success',
    title: '¡MISIÓN COMPLETADA!',
    message: `+${activeMission.value.reward} Bs`
  }
  
  emit('missionComplete', activeMission.value)
  
  setTimeout(() => {
    missionResult.value = null
  }, 3000)
  
  activeMission.value = null
}

function failMission(reason) {
  if (!activeMission.value) return
  
  clearInterval(timerInterval)
  
  missionResult.value = {
    type: 'fail',
    title: 'MISIÓN FALLIDA',
    message: reason
  }
  
  emit('missionFail', activeMission.value)
  
  setTimeout(() => {
    missionResult.value = null
  }, 3000)
  
  activeMission.value = null
}

function cancelMission() {
  failMission('Misión cancelada')
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

defineExpose({
  activeMission,
  distanceToTarget
})
</script>

<style scoped>
.mission-container {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 100;
}

.mission-btn {
  padding: 15px 25px;
  font-size: 18px;
  font-weight: bold;
  color: white;
  background: linear-gradient(135deg, #FFB300 0%, #FF8F00 100%);
  border: 3px solid rgba(255, 255, 255, 0.5);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0,0,0,0.3);
}

.mission-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(255, 179, 0, 0.5);
}

.mission-panel {
  background: rgba(0,0,0,0.85);
  border: 3px solid #FFB300;
  border-radius: 15px;
  padding: 20px;
  min-width: 300px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.5);
}

.mission-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.mission-header h3 {
  color: #FFB300;
  margin: 0;
  font-size: 20px;
}

.mission-cancel {
  background: rgba(191, 54, 12, 0.8);
  border: none;
  color: white;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 16px;
  transition: all 0.3s ease;
}

.mission-cancel:hover {
  background: rgba(191, 54, 12, 1);
  transform: scale(1.1);
}

.mission-info {
  color: white;
}

.mission-objective {
  font-size: 16px;
  margin-bottom: 15px;
}

.mission-stats {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.mission-stat {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  background: rgba(255,255,255,0.1);
  padding: 8px 12px;
  border-radius: 8px;
}

.stat-icon {
  font-size: 20px;
}

.mission-result {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0,0,0,0.95);
  border: 4px solid;
  border-radius: 20px;
  padding: 40px 60px;
  text-align: center;
  animation: popIn 0.5s ease;
  z-index: 2000;
}

@keyframes popIn {
  0% { transform: translate(-50%, -50%) scale(0.5); opacity: 0; }
  100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
}

.mission-result.success {
  border-color: #8BC34A;
}

.mission-result.fail {
  border-color: #BF360C;
}

.mission-result h2 {
  font-size: 36px;
  margin: 0 0 15px 0;
  color: white;
}

.mission-result.success h2 {
  color: #8BC34A;
}

.mission-result.fail h2 {
  color: #BF360C;
}

.mission-result p {
  font-size: 24px;
  margin: 0;
  color: #FFB300;
}
</style>
