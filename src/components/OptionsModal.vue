<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <h2 class="modal-title">OPCIONES</h2>
      
      <div class="options-list">
        <div class="option-item">
          <div class="option-info">
            <span class="option-icon">🔊</span>
            <div>
              <h3 class="option-name">Sonido</h3>
              <p class="option-desc">Activa o desactiva todos los sonidos del juego</p>
            </div>
          </div>
          <label class="toggle">
            <input type="checkbox" v-model="localOptions.sound" @change="toggleSound">
            <span class="toggle-slider"></span>
          </label>
        </div>

        <div class="option-item">
          <div class="option-info">
            <span class="option-icon">⭕</span>
            <div>
              <h3 class="option-name">Mostrar nombres de anillos</h3>
              <p class="option-desc">Muestra etiquetas con el número de anillo en el mapa</p>
            </div>
          </div>
          <label class="toggle">
            <input type="checkbox" v-model="localOptions.showRingNames" @change="toggleRingNames">
            <span class="toggle-slider"></span>
          </label>
        </div>

        <div class="option-item">
          <div class="option-info">
            <span class="option-icon">🛣️</span>
            <div>
              <h3 class="option-name">Mostrar nombres de avenidas</h3>
              <p class="option-desc">Muestra nombres de avenidas principales en el mapa</p>
            </div>
          </div>
          <label class="toggle">
            <input type="checkbox" v-model="localOptions.showAvenueNames" @change="toggleAvenueNames">
            <span class="toggle-slider"></span>
          </label>
        </div>
      </div>

      <div class="modal-buttons">
        <button class="modal-btn primary" @click="save" @mouseenter="playHover">GUARDAR</button>
        <button class="modal-btn" @click="close" @mouseenter="playHover">CANCELAR</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  options: Object
})

const emit = defineEmits(['update', 'close'])

const localOptions = ref({ ...props.options })

let soundSystem = null

// Importar SoundSystem
import('../game/SoundSystem').then(module => {
  soundSystem = new module.SoundSystem()
  soundSystem.setEnabled(localOptions.value.sound)
})

function save() {
  if (soundSystem) soundSystem.playButtonClick()
  emit('update', localOptions.value)
}

function close() {
  if (soundSystem) soundSystem.playButtonClick()
  emit('close')
}

function toggleSound() {
  if (soundSystem) soundSystem.playToggle(localOptions.value.sound)
}

function toggleRingNames() {
  if (soundSystem) soundSystem.playToggle(localOptions.value.showRingNames)
}

function toggleAvenueNames() {
  if (soundSystem) soundSystem.playToggle(localOptions.value.showAvenueNames)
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
  max-width: 600px;
  width: 90%;
  animation: scaleIn 0.3s ease;
  border: 3px solid rgba(100, 181, 246, 0.5);
}

.modal-title {
  font-size: 36px;
  color: #64B5F6;
  text-align: center;
  margin-bottom: 30px;
  text-transform: uppercase;
  letter-spacing: 2px;
}

.options-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 30px;
}

.option-item {
  background: rgba(255,255,255,0.05);
  border: 2px solid rgba(255,255,255,0.2);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
}

.option-info {
  display: flex;
  gap: 15px;
  align-items: center;
  flex: 1;
}

.option-icon {
  font-size: 32px;
}

.option-name {
  font-size: 18px;
  color: white;
  margin: 0 0 5px 0;
}

.option-desc {
  font-size: 13px;
  color: rgba(255,255,255,0.6);
  margin: 0;
}

.toggle {
  position: relative;
  display: inline-block;
  width: 60px;
  height: 34px;
  flex-shrink: 0;
}

.toggle input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ccc;
  transition: 0.4s;
  border-radius: 34px;
}

.toggle-slider:before {
  position: absolute;
  content: "";
  height: 26px;
  width: 26px;
  left: 4px;
  bottom: 4px;
  background-color: white;
  transition: 0.4s;
  border-radius: 50%;
}

.toggle input:checked + .toggle-slider {
  background-color: #8BC34A;
}

.toggle input:checked + .toggle-slider:before {
  transform: translateX(26px);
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
  background: linear-gradient(135deg, #64B5F6 0%, #42A5F5 100%);
}
</style>
