export class SoundSystem {
  constructor() {
    this.audioContext = null
    this.enabled = true
    this.engineOscillator = null
    this.engineGain = null
    this.isEngineRunning = false
    
    // Inicializar AudioContext (se activa con interacción del usuario)
    this.initAudioContext()
  }

  initAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)()
    } catch (e) {
      console.warn('Web Audio API no soportada')
      this.enabled = false
    }
  }

  setEnabled(enabled) {
    this.enabled = enabled
    if (!enabled && this.isEngineRunning) {
      this.stopEngine()
    }
  }

  // Sonido del motor (continuo, varía con RPM)
  startEngine() {
    if (!this.enabled || !this.audioContext || this.isEngineRunning) return
    
    // Reanudar contexto si está suspendido
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume()
    }
    
    this.engineOscillator = this.audioContext.createOscillator()
    this.engineGain = this.audioContext.createGain()
    
    this.engineOscillator.type = 'sawtooth'
    this.engineOscillator.frequency.value = 80
    this.engineGain.gain.value = 0.1
    
    this.engineOscillator.connect(this.engineGain)
    this.engineGain.connect(this.audioContext.destination)
    
    this.engineOscillator.start()
    this.isEngineRunning = true
  }

  updateEngine(rpm, speed) {
    if (!this.enabled || !this.isEngineRunning || !this.engineOscillator) return
    
    // Frecuencia base + variación por RPM
    const baseFreq = 80
    const rpmFactor = (rpm / 6000) * 150
    const speedFactor = Math.abs(speed) * 2
    
    const targetFreq = baseFreq + rpmFactor + speedFactor
    this.engineOscillator.frequency.setTargetAtTime(
      targetFreq,
      this.audioContext.currentTime,
      0.1
    )
    
    // Volumen varía con velocidad
    const volume = 0.05 + (Math.abs(speed) / 150) * 0.15
    this.engineGain.gain.setTargetAtTime(
      volume,
      this.audioContext.currentTime,
      0.1
    )
  }

  stopEngine() {
    if (!this.isEngineRunning || !this.engineOscillator) return
    
    try {
      this.engineOscillator.stop()
      this.engineOscillator.disconnect()
      this.engineGain.disconnect()
    } catch (e) {
      // Ignorar errores si ya está detenido
    }
    
    this.engineOscillator = null
    this.engineGain = null
    this.isEngineRunning = false
  }

  // Sonido de cambio de marcha
  playGearShift() {
    if (!this.enabled || !this.audioContext) return
    
    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()
    
    oscillator.type = 'square'
    oscillator.frequency.value = 200
    gainNode.gain.value = 0.15
    
    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)
    
    oscillator.start()
    
    // Bajar frecuencia rápidamente
    oscillator.frequency.exponentialRampToValueAtTime(
      100,
      this.audioContext.currentTime + 0.1
    )
    
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      this.audioContext.currentTime + 0.15
    )
    
    setTimeout(() => {
      oscillator.stop()
      oscillator.disconnect()
      gainNode.disconnect()
    }, 150)
  }

  // Sonido de colisión
  playCollision() {
    if (!this.enabled || !this.audioContext) return
    
    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()
    const filter = this.audioContext.createBiquadFilter()
    
    oscillator.type = 'sawtooth'
    oscillator.frequency.value = 100
    filter.type = 'lowpass'
    filter.frequency.value = 500
    gainNode.gain.value = 0.3
    
    oscillator.connect(filter)
    filter.connect(gainNode)
    gainNode.connect(this.audioContext.destination)
    
    oscillator.start()
    
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      this.audioContext.currentTime + 0.2
    )
    
    setTimeout(() => {
      oscillator.stop()
      oscillator.disconnect()
      filter.disconnect()
      gainNode.disconnect()
    }, 200)
  }

  // Sonido de bocina
  playHorn() {
    if (!this.enabled || !this.audioContext) return
    
    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()
    
    oscillator.type = 'sine'
    oscillator.frequency.value = 440
    gainNode.gain.value = 0.2
    
    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)
    
    oscillator.start()
    
    setTimeout(() => {
      oscillator.stop()
      oscillator.disconnect()
      gainNode.disconnect()
    }, 300)
  }

  // Sonido de freno
  playBrake() {
    if (!this.enabled || !this.audioContext) return
    
    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()
    
    oscillator.type = 'sawtooth'
    oscillator.frequency.value = 150
    gainNode.gain.value = 0.1
    
    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)
    
    oscillator.start()
    
    oscillator.frequency.exponentialRampToValueAtTime(
      80,
      this.audioContext.currentTime + 0.3
    )
    
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      this.audioContext.currentTime + 0.3
    )
    
    setTimeout(() => {
      oscillator.stop()
      oscillator.disconnect()
      gainNode.disconnect()
    }, 300)
  }

  // Sonido de misión completada
  playMissionComplete() {
    if (!this.enabled || !this.audioContext) return
    
    const notes = [523.25, 659.25, 783.99] // C5, E5, G5
    
    notes.forEach((freq, index) => {
      setTimeout(() => {
        const oscillator = this.audioContext.createOscillator()
        const gainNode = this.audioContext.createGain()
        
        oscillator.type = 'sine'
        oscillator.frequency.value = freq
        gainNode.gain.value = 0.2
        
        oscillator.connect(gainNode)
        gainNode.connect(this.audioContext.destination)
        
        oscillator.start()
        
        gainNode.gain.exponentialRampToValueAtTime(
          0.01,
          this.audioContext.currentTime + 0.3
        )
        
        setTimeout(() => {
          oscillator.stop()
          oscillator.disconnect()
          gainNode.disconnect()
        }, 300)
      }, index * 150)
    })
  }

  // Sonido de misión fallida
  playMissionFail() {
    if (!this.enabled || !this.audioContext) return
    
    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()
    
    oscillator.type = 'sawtooth'
    oscillator.frequency.value = 200
    gainNode.gain.value = 0.2
    
    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)
    
    oscillator.start()
    
    oscillator.frequency.exponentialRampToValueAtTime(
      100,
      this.audioContext.currentTime + 0.5
    )
    
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      this.audioContext.currentTime + 0.5
    )
    
    setTimeout(() => {
      oscillator.stop()
      oscillator.disconnect()
      gainNode.disconnect()
    }, 500)
  }

  // Sonido de clic en botón
  playButtonClick() {
    if (!this.enabled || !this.audioContext) return
    
    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()
    
    oscillator.type = 'sine'
    oscillator.frequency.value = 800
    gainNode.gain.value = 0.15
    
    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)
    
    oscillator.start()
    
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      this.audioContext.currentTime + 0.1
    )
    
    setTimeout(() => {
      oscillator.stop()
      oscillator.disconnect()
      gainNode.disconnect()
    }, 100)
  }

  // Sonido de hover en botón
  playButtonHover() {
    if (!this.enabled || !this.audioContext) return
    
    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()
    
    oscillator.type = 'sine'
    oscillator.frequency.value = 600
    gainNode.gain.value = 0.08
    
    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)
    
    oscillator.start()
    
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      this.audioContext.currentTime + 0.05
    )
    
    setTimeout(() => {
      oscillator.stop()
      oscillator.disconnect()
      gainNode.disconnect()
    }, 50)
  }

  // Sonido de toggle/switch
  playToggle(isOn) {
    if (!this.enabled || !this.audioContext) return
    
    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()
    
    oscillator.type = 'sine'
    oscillator.frequency.value = isOn ? 1000 : 700
    gainNode.gain.value = 0.12
    
    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)
    
    oscillator.start()
    
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      this.audioContext.currentTime + 0.08
    )
    
    setTimeout(() => {
      oscillator.stop()
      oscillator.disconnect()
      gainNode.disconnect()
    }, 80)
  }

  // Sonido de selección de auto
  playCarSelect() {
    if (!this.enabled || !this.audioContext) return
    
    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()
    
    oscillator.type = 'triangle'
    oscillator.frequency.value = 500
    gainNode.gain.value = 0.15
    
    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)
    
    oscillator.start()
    
    oscillator.frequency.exponentialRampToValueAtTime(
      700,
      this.audioContext.currentTime + 0.15
    )
    
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      this.audioContext.currentTime + 0.15
    )
    
    setTimeout(() => {
      oscillator.stop()
      oscillator.disconnect()
      gainNode.disconnect()
    }, 150)
  }

  // Sonido de abrir modal
  playModalOpen() {
    if (!this.enabled || !this.audioContext) return
    
    const notes = [400, 500, 600]
    
    notes.forEach((freq, index) => {
      setTimeout(() => {
        const oscillator = this.audioContext.createOscillator()
        const gainNode = this.audioContext.createGain()
        
        oscillator.type = 'sine'
        oscillator.frequency.value = freq
        gainNode.gain.value = 0.1
        
        oscillator.connect(gainNode)
        gainNode.connect(this.audioContext.destination)
        
        oscillator.start()
        
        gainNode.gain.exponentialRampToValueAtTime(
          0.01,
          this.audioContext.currentTime + 0.1
        )
        
        setTimeout(() => {
          oscillator.stop()
          oscillator.disconnect()
          gainNode.disconnect()
        }, 100)
      }, index * 40)
    })
  }

  // Sonido de cerrar modal
  playModalClose() {
    if (!this.enabled || !this.audioContext) return
    
    const notes = [600, 500, 400]
    
    notes.forEach((freq, index) => {
      setTimeout(() => {
        const oscillator = this.audioContext.createOscillator()
        const gainNode = this.audioContext.createGain()
        
        oscillator.type = 'sine'
        oscillator.frequency.value = freq
        gainNode.gain.value = 0.1
        
        oscillator.connect(gainNode)
        gainNode.connect(this.audioContext.destination)
        
        oscillator.start()
        
        gainNode.gain.exponentialRampToValueAtTime(
          0.01,
          this.audioContext.currentTime + 0.1
        )
        
        setTimeout(() => {
          oscillator.stop()
          oscillator.disconnect()
          gainNode.disconnect()
        }, 100)
      }, index * 40)
    })
  }

  // Limpiar recursos
  destroy() {
    this.stopEngine()
    if (this.audioContext) {
      this.audioContext.close()
    }
  }
}
