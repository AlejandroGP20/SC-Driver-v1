export class GameEngine {
  constructor(ctx, map, carStats = null, soundSystem = null) {
    this.ctx = ctx
    this.map = map
    this.soundSystem = soundSystem
    
    const defaultStats = carStats || { maxSpeed: 80, turnSpeed: 0.04, type: 'trufi' }
    this.carType = defaultStats.type || 'trufi'
    
    this.player = {
      x: map.centerX,
      y: map.centerY - 300,
      angle: -Math.PI / 2, // -90 grados = apunta hacia arriba
      speed: 0,
      rpm: 0,
      gear: 1,
      maxSpeed: defaultStats.maxSpeed,
      baseAcceleration: 0.3,
      turnSpeed: defaultStats.turnSpeed,
      width: 30,
      height: 50
    }
    
    this.gears = {
      0: { name: 'R', minSpeed: -15, maxSpeed: 0, acceleration: 0.2, maxRPM: 3000 },
      1: { name: '1', minSpeed: 0, maxSpeed: 20, acceleration: 0.5, maxRPM: 4000 },
      2: { name: '2', minSpeed: 15, maxSpeed: 40, acceleration: 0.4, maxRPM: 4500 },
      3: { name: '3', minSpeed: 35, maxSpeed: 60, acceleration: 0.35, maxRPM: 5000 },
      4: { name: '4', minSpeed: 55, maxSpeed: 80, acceleration: 0.3, maxRPM: 5500 },
      5: { name: '5', minSpeed: 75, maxSpeed: defaultStats.maxSpeed, acceleration: 0.25, maxRPM: 6000 }
    }
    
    this.camera = {
      x: this.player.x - ctx.canvas.width / 2,
      y: this.player.y - ctx.canvas.height / 2
    }
    
    this.zoom = 1
    this.targetZoom = 1
    this.minZoom = 0.3
    this.maxZoom = 2
    
    this.keys = {}
    this.joystick = { angle: 0, power: 0 }
    this.collisionCooldown = 0
    
    this.missionTarget = null
    
    this.lastBrakeState = false
    
    // Iniciar sonido del motor
    if (this.soundSystem) {
      this.soundSystem.startEngine()
    }
  }

  updateCarStats(carStats) {
    this.player.maxSpeed = carStats.maxSpeed
    this.player.turnSpeed = carStats.turnSpeed
    this.carType = carStats.type || 'trufi'
    this.gears[5].maxSpeed = carStats.maxSpeed
  }

  setMissionTarget(x, y) {
    this.missionTarget = { x, y }
  }

  handleInput(key, isPressed) {
    this.keys[key] = isPressed
  }

  handleJoystick(angle, power) {
    this.joystick = { angle, power }
  }

  update() {
    const currentGear = this.gears[this.player.gear]
    
    // Controles de teclado - WASD
    let accelerating = false
    let braking = false
    
    if (this.keys['w'] || this.keys['W']) {
      if (this.player.gear > 0) {
        const acceleration = currentGear.acceleration
        this.player.speed = Math.min(this.player.speed + acceleration, currentGear.maxSpeed)
        accelerating = true
      }
    }
    
    if (this.keys['s'] || this.keys['S']) {
      if (this.player.gear === 0) {
        // En reversa, S acelera hacia atrás
        this.player.speed = Math.max(this.player.speed - 0.3, currentGear.minSpeed)
        accelerating = true
      } else if (this.player.speed > 0) {
        // Frenar si está en marcha adelante
        this.player.speed = Math.max(this.player.speed - 1.5, 0)
        braking = true
        
        // Sonido de freno
        if (!this.lastBrakeState && this.soundSystem && this.player.speed > 10) {
          this.soundSystem.playBrake()
        }
      }
    }
    
    this.lastBrakeState = braking
    
    // Solo girar si hay velocidad Y se presiona A o D
    if (Math.abs(this.player.speed) > 1) {
      const turnMultiplier = this.player.speed < 0 ? -1 : 1 // Invertir giro en reversa
      if (this.keys['a'] || this.keys['A']) {
        this.player.angle -= this.player.turnSpeed * Math.min(Math.abs(this.player.speed) / 30, 1) * turnMultiplier
      }
      if (this.keys['d'] || this.keys['D']) {
        this.player.angle += this.player.turnSpeed * Math.min(Math.abs(this.player.speed) / 30, 1) * turnMultiplier
      }
    }
    
    // Controles joystick
    if (this.joystick.power > 0.1) {
      const targetAngle = this.joystick.angle - Math.PI / 2
      this.player.angle = targetAngle
      if (this.player.gear > 0) {
        this.player.speed = Math.min(this.player.speed + currentGear.acceleration * this.joystick.power, currentGear.maxSpeed)
        accelerating = true
      }
    }
    
    // Fricción natural
    if (!accelerating && !braking) {
      if (Math.abs(this.player.speed) < 0.1) {
        this.player.speed = 0
      } else {
        this.player.speed *= 0.98
      }
    }
    
    // Calcular RPM basado en velocidad y marcha
    const speedInGear = Math.abs(this.player.speed) - Math.abs(currentGear.minSpeed)
    const gearRange = Math.abs(currentGear.maxSpeed - currentGear.minSpeed)
    this.player.rpm = Math.max(0, (speedInGear / gearRange) * currentGear.maxRPM)
    
    // Si RPM está en rojo por mucho tiempo, perder potencia
    if (this.player.rpm > currentGear.maxRPM * 0.9 && this.player.gear < 5 && this.player.gear > 0) {
      this.player.speed *= 0.99 // Pérdida de potencia
    }
    
    // Guardar posición anterior
    const oldX = this.player.x
    const oldY = this.player.y
    const oldAngle = this.player.angle
    
    // Movimiento - solo en la dirección que apunta el auto
    const moveX = Math.cos(this.player.angle) * this.player.speed * 0.1
    const moveY = Math.sin(this.player.angle) * this.player.speed * 0.1
    
    this.player.x += moveX
    this.player.y += moveY
    
    // Verificar colisión con zonas no transitables
    if (!this.map.isOnRoad(this.player.x, this.player.y)) {
      // Detener completamente y volver a posición anterior
      this.player.x = oldX
      this.player.y = oldY
      this.player.speed = 0 // Detener en seco
      
      if (this.collisionCooldown === 0) {
        this.collisionCooldown = 30
        // Sonido de colisión
        if (this.soundSystem) {
          this.soundSystem.playCollision()
        }
      }
    }
    
    if (this.collisionCooldown > 0) {
      this.collisionCooldown--
    }
    
    // Actualizar sonido del motor
    if (this.soundSystem) {
      this.soundSystem.updateEngine(this.player.rpm, this.player.speed)
    }
    
    // Actualizar zoom suave
    this.zoom += (this.targetZoom - this.zoom) * 0.1
    
    // Actualizar cámara (smooth follow)
    const targetCameraX = this.player.x - (this.ctx.canvas.width / this.zoom) / 2
    const targetCameraY = this.player.y - (this.ctx.canvas.height / this.zoom) / 2
    this.camera.x += (targetCameraX - this.camera.x) * 0.1
    this.camera.y += (targetCameraY - this.camera.y) * 0.1
  }

  changeGear() {
    // Cambiar de marcha
    if (this.player.gear === 0) {
      this.player.gear = 1
      if (this.soundSystem) {
        this.soundSystem.playGearShift()
      }
    } else if (this.player.gear < 5) {
      const nextGear = this.gears[this.player.gear + 1]
      if (this.player.speed >= nextGear.minSpeed - 5) {
        this.player.gear++
        if (this.soundSystem) {
          this.soundSystem.playGearShift()
        }
      }
    }
  }

  shiftToReverse() {
    if (Math.abs(this.player.speed) < 0.5) {
      this.player.gear = 0
      if (this.soundSystem) {
        this.soundSystem.playGearShift()
      }
    }
  }

  handleZoom(delta) {
    this.targetZoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.targetZoom + delta))
  }

  render(options = {}) {
    // Limpiar canvas
    this.ctx.clearRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height)
    
    this.ctx.save()
    
    // Aplicar zoom
    this.ctx.scale(this.zoom, this.zoom)
    
    // Aplicar transformación de cámara
    this.ctx.translate(-this.camera.x, -this.camera.y)
    
    // Renderizar mapa
    this.map.render(this.ctx, options)
    
    // Renderizar marcador de misión si existe
    if (this.missionTarget) {
      this.ctx.save()
      this.ctx.fillStyle = '#FFB300'
      this.ctx.strokeStyle = '#FF8F00'
      this.ctx.lineWidth = 3
      
      // Bandera de destino
      this.ctx.beginPath()
      this.ctx.arc(this.missionTarget.x, this.missionTarget.y, 30, 0, Math.PI * 2)
      this.ctx.fill()
      this.ctx.stroke()
      
      // Texto
      this.ctx.fillStyle = 'white'
      this.ctx.font = 'bold 24px Arial'
      this.ctx.textAlign = 'center'
      this.ctx.fillText('🏁', this.missionTarget.x, this.missionTarget.y + 8)
      
      this.ctx.restore()
    }
    
    // Renderizar jugador
    this.ctx.save()
    this.ctx.translate(this.player.x, this.player.y)
    this.ctx.rotate(this.player.angle + Math.PI / 2) // Rotar 90 grados para que el dibujo quede vertical
    
    // Renderizar según el tipo de vehículo
    if (this.carType === 'moto') {
      this.renderMoto()
    } else if (this.carType === 'taxi') {
      this.renderTaxi()
    } else {
      this.renderTrufi()
    }
    
    // Efecto de colisión
    if (this.collisionCooldown > 0) {
      this.ctx.strokeStyle = '#ff0000'
      this.ctx.lineWidth = 2
      const size = this.carType === 'moto' ? 20 : 25
      this.ctx.strokeRect(-size - 5, -size - 5, size * 2 + 10, size * 2 + 10)
    }
    
    this.ctx.restore()
    this.ctx.restore()
  }

  renderTrufi() {
    const w = 30
    const h = 50
    
    // Sombra
    this.ctx.fillStyle = 'rgba(0,0,0,0.3)'
    this.ctx.fillRect(-w/2 + 2, -h/2 + 2, w, h)
    
    // Carrocería principal (Trufi - más cuadrado)
    this.ctx.fillStyle = '#c0392b'
    this.ctx.fillRect(-w/2, -h/2, w, h)
    
    // Techo
    this.ctx.fillStyle = '#e74c3c'
    this.ctx.fillRect(-w/2 + 3, -h/2 + 8, w - 6, h - 16)
    
    // Parabrisas delantero
    this.ctx.fillStyle = '#34495e'
    this.ctx.fillRect(-w/2 + 5, -h/2 + 5, w - 10, 8)
    
    // Parabrisas trasero
    this.ctx.fillStyle = '#2c3e50'
    this.ctx.fillRect(-w/2 + 5, h/2 - 13, w - 10, 8)
    
    // Ventanas laterales
    this.ctx.fillStyle = '#34495e'
    this.ctx.fillRect(-w/2 + 2, -8, 3, 16)
    this.ctx.fillRect(w/2 - 5, -8, 3, 16)
    
    // Faros delanteros
    if (this.player.speed > 0 || this.player.gear > 0) {
      this.ctx.fillStyle = '#ffeb3b'
      this.ctx.fillRect(-8, -h/2 - 3, 5, 3)
      this.ctx.fillRect(3, -h/2 - 3, 5, 3)
    }
    
    // Luces traseras
    this.ctx.fillStyle = this.player.speed < 0 ? '#ffffff' : '#8b0000'
    this.ctx.fillRect(-8, h/2, 5, 3)
    this.ctx.fillRect(3, h/2, 5, 3)
    
    // Ruedas
    this.ctx.fillStyle = '#1a1a1a'
    this.ctx.fillRect(-w/2 - 2, -h/2 + 10, 4, 8)
    this.ctx.fillRect(w/2 - 2, -h/2 + 10, 4, 8)
    this.ctx.fillRect(-w/2 - 2, h/2 - 18, 4, 8)
    this.ctx.fillRect(w/2 - 2, h/2 - 18, 4, 8)
    
    // Franja de trufi
    this.ctx.fillStyle = '#FFB300'
    this.ctx.fillRect(-w/2, 0, w, 4)
  }

  renderTaxi() {
    const w = 28
    const h = 45
    
    // Sombra
    this.ctx.fillStyle = 'rgba(0,0,0,0.3)'
    this.ctx.fillRect(-w/2 + 2, -h/2 + 2, w, h)
    
    // Carrocería principal (Taxi - amarillo)
    this.ctx.fillStyle = '#f1c40f'
    this.ctx.fillRect(-w/2, -h/2, w, h)
    
    // Techo
    this.ctx.fillStyle = '#f39c12'
    this.ctx.fillRect(-w/2 + 3, -h/2 + 8, w - 6, h - 16)
    
    // Letrero de TAXI
    this.ctx.fillStyle = '#000'
    this.ctx.fillRect(-8, -h/2 - 5, 16, 5)
    this.ctx.fillStyle = '#fff'
    this.ctx.font = 'bold 6px Arial'
    this.ctx.textAlign = 'center'
    this.ctx.fillText('TAXI', 0, -h/2 - 1)
    
    // Parabrisas delantero
    this.ctx.fillStyle = '#34495e'
    this.ctx.fillRect(-w/2 + 5, -h/2 + 5, w - 10, 8)
    
    // Parabrisas trasero
    this.ctx.fillStyle = '#2c3e50'
    this.ctx.fillRect(-w/2 + 5, h/2 - 13, w - 10, 8)
    
    // Ventanas laterales
    this.ctx.fillStyle = '#34495e'
    this.ctx.fillRect(-w/2 + 2, -8, 3, 16)
    this.ctx.fillRect(w/2 - 5, -8, 3, 16)
    
    // Faros delanteros
    if (this.player.speed > 0 || this.player.gear > 0) {
      this.ctx.fillStyle = '#ffeb3b'
      this.ctx.fillRect(-8, -h/2 - 3, 5, 3)
      this.ctx.fillRect(3, -h/2 - 3, 5, 3)
    }
    
    // Luces traseras
    this.ctx.fillStyle = this.player.speed < 0 ? '#ffffff' : '#8b0000'
    this.ctx.fillRect(-8, h/2, 5, 3)
    this.ctx.fillRect(3, h/2, 5, 3)
    
    // Ruedas
    this.ctx.fillStyle = '#1a1a1a'
    this.ctx.fillRect(-w/2 - 2, -h/2 + 10, 4, 8)
    this.ctx.fillRect(w/2 - 2, -h/2 + 10, 4, 8)
    this.ctx.fillRect(-w/2 - 2, h/2 - 18, 4, 8)
    this.ctx.fillRect(w/2 - 2, h/2 - 18, 4, 8)
  }

  renderMoto() {
    const w = 20
    const h = 35
    
    // Sombra
    this.ctx.fillStyle = 'rgba(0,0,0,0.3)'
    this.ctx.fillRect(-w/2 + 2, -h/2 + 2, w, h)
    
    // Carrocería (Moto - más delgada)
    this.ctx.fillStyle = '#2c3e50'
    this.ctx.fillRect(-w/2 + 5, -h/2, w - 10, h)
    
    // Asiento
    this.ctx.fillStyle = '#34495e'
    this.ctx.fillRect(-w/2 + 3, -5, w - 6, 15)
    
    // Manubrio
    this.ctx.fillStyle = '#7f8c8d'
    this.ctx.fillRect(-w/2, -h/2 + 5, w, 3)
    
    // Conductor (casco)
    this.ctx.fillStyle = '#e74c3c'
    this.ctx.beginPath()
    this.ctx.arc(0, -8, 6, 0, Math.PI * 2)
    this.ctx.fill()
    
    // Cuerpo del conductor
    this.ctx.fillStyle = '#3498db'
    this.ctx.fillRect(-4, -2, 8, 12)
    
    // Faro delantero
    if (this.player.speed > 0 || this.player.gear > 0) {
      this.ctx.fillStyle = '#ffeb3b'
      this.ctx.fillRect(-4, -h/2 - 3, 8, 3)
    }
    
    // Luz trasera
    this.ctx.fillStyle = this.player.speed < 0 ? '#ffffff' : '#8b0000'
    this.ctx.fillRect(-4, h/2, 8, 3)
    
    // Ruedas (más pequeñas)
    this.ctx.fillStyle = '#1a1a1a'
    this.ctx.beginPath()
    this.ctx.arc(0, -h/2 + 8, 5, 0, Math.PI * 2)
    this.ctx.fill()
    this.ctx.beginPath()
    this.ctx.arc(0, h/2 - 8, 5, 0, Math.PI * 2)
    this.ctx.fill()
  }

  getCurrentLocation() {
    return this.map.getLocationName(this.player.x, this.player.y)
  }

  getRPMPercentage() {
    const currentGear = this.gears[this.player.gear]
    return Math.min((this.player.rpm / currentGear.maxRPM) * 100, 100)
  }

  getRPMColor() {
    const percentage = this.getRPMPercentage()
    if (percentage < 70) return '#27ae60'
    if (percentage < 90) return '#f39c12'
    return '#e74c3c'
  }

  getCurrentGearName() {
    return this.gears[this.player.gear].name
  }
}
