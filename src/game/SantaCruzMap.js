export class SantaCruzMap {
  constructor() {
    this.rings = [
      { radius: 400, name: 'Anillo 1' },
      { radius: 800, name: 'Anillo 2' },
      { radius: 1200, name: 'Anillo 3' },
      { radius: 1600, name: 'Anillo 4' }
    ]
    
    this.radials = [
      { angle: 0, name: 'Radial 17' },
      { angle: Math.PI / 6, name: 'Radial 19' },
      { angle: Math.PI / 3, name: 'Radial 21' },
      { angle: Math.PI / 2, name: 'Radial 23' },
      { angle: 2 * Math.PI / 3, name: 'Av. Santos Dumont' },
      { angle: 5 * Math.PI / 6, name: 'Av. Grigotá' },
      { angle: Math.PI, name: 'Av. Banzer' },
      { angle: 7 * Math.PI / 6, name: 'Av. Monseñor Rivero' },
      { angle: 4 * Math.PI / 3, name: 'Av. Cristo Redentor' },
      { angle: 3 * Math.PI / 2, name: 'Av. San Martín' },
      { angle: 5 * Math.PI / 3, name: 'Av. Alemana' },
      { angle: 11 * Math.PI / 6, name: 'Av. Paraguá' }
    ]
    
    this.centerX = 2000
    this.centerY = 2000
    this.roadWidth = 80
    this.plazaRadius = 80
    this.gridStreetWidth = 60
  }

  render(ctx, options = {}) {
    // Fondo verde (áreas verdes) - dibujar un área grande
    ctx.fillStyle = '#2d5016'
    ctx.fillRect(0, 0, 4000, 4000)
    
    // Dibujar anillos (carreteras circulares)
    this.rings.forEach((ring, index) => {
      // Carretera (gris oscuro)
      ctx.strokeStyle = '#444'
      ctx.lineWidth = this.roadWidth
      ctx.beginPath()
      ctx.arc(this.centerX, this.centerY, ring.radius, 0, Math.PI * 2)
      ctx.stroke()
      
      // Líneas divisorias amarillas
      ctx.strokeStyle = '#ffeb3b'
      ctx.lineWidth = 2
      ctx.setLineDash([20, 20])
      ctx.beginPath()
      ctx.arc(this.centerX, this.centerY, ring.radius, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])
      
      // Mostrar nombre del anillo si está activado
      if (options.showRingNames) {
        ctx.save()
        ctx.fillStyle = 'rgba(255, 179, 0, 0.9)'
        ctx.font = 'bold 20px Arial'
        ctx.textAlign = 'center'
        ctx.fillText(ring.name, this.centerX + ring.radius - 50, this.centerY - 10)
        ctx.restore()
      }
    })
    
    // Dibujar radiales (avenidas que cruzan los anillos)
    this.radials.forEach(radial => {
      const innerRadius = this.rings[0].radius
      const outerRadius = this.rings[this.rings.length - 1].radius + 200
      const x1 = this.centerX + Math.cos(radial.angle) * innerRadius
      const y1 = this.centerY + Math.sin(radial.angle) * innerRadius
      const x2 = this.centerX + Math.cos(radial.angle) * outerRadius
      const y2 = this.centerY + Math.sin(radial.angle) * outerRadius
      
      // Carretera
      ctx.strokeStyle = '#444'
      ctx.lineWidth = this.roadWidth
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
      
      // Línea divisoria
      ctx.strokeStyle = '#ffeb3b'
      ctx.lineWidth = 2
      ctx.setLineDash([20, 20])
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
      ctx.setLineDash([])
      
      // Mostrar nombre de avenida si está activado
      if (options.showAvenueNames) {
        ctx.save()
        const labelX = this.centerX + Math.cos(radial.angle) * (outerRadius - 100)
        const labelY = this.centerY + Math.sin(radial.angle) * (outerRadius - 100)
        ctx.fillStyle = 'rgba(100, 181, 246, 0.9)'
        ctx.font = 'bold 16px Arial'
        ctx.textAlign = 'center'
        ctx.fillText(radial.name, labelX, labelY)
        ctx.restore()
      }
    })
    
    // Dibujar cuadrícula del centro (dentro del 1er anillo)
    const gridRadius = this.rings[0].radius - 50
    const numStreets = 6
    const spacing = (gridRadius * 2) / numStreets
    
    // Calles horizontales
    for (let i = -numStreets / 2; i <= numStreets / 2; i++) {
      const y = this.centerY + i * spacing
      
      // Carretera
      ctx.strokeStyle = '#444'
      ctx.lineWidth = this.gridStreetWidth
      ctx.beginPath()
      ctx.moveTo(this.centerX - gridRadius, y)
      ctx.lineTo(this.centerX + gridRadius, y)
      ctx.stroke()
      
      // Línea divisoria
      ctx.strokeStyle = '#ffeb3b'
      ctx.lineWidth = 2
      ctx.setLineDash([15, 15])
      ctx.beginPath()
      ctx.moveTo(this.centerX - gridRadius, y)
      ctx.lineTo(this.centerX + gridRadius, y)
      ctx.stroke()
      ctx.setLineDash([])
    }
    
    // Calles verticales
    for (let i = -numStreets / 2; i <= numStreets / 2; i++) {
      const x = this.centerX + i * spacing
      
      // Carretera
      ctx.strokeStyle = '#444'
      ctx.lineWidth = this.gridStreetWidth
      ctx.beginPath()
      ctx.moveTo(x, this.centerY - gridRadius)
      ctx.lineTo(x, this.centerY + gridRadius)
      ctx.stroke()
      
      // Línea divisoria
      ctx.strokeStyle = '#ffeb3b'
      ctx.lineWidth = 2
      ctx.setLineDash([15, 15])
      ctx.beginPath()
      ctx.moveTo(x, this.centerY - gridRadius)
      ctx.lineTo(x, this.centerY + gridRadius)
      ctx.stroke()
      ctx.setLineDash([])
    }
    
    // Plaza 24 de Septiembre (centro)
    ctx.fillStyle = '#4a7c2c'
    ctx.beginPath()
    ctx.arc(this.centerX, this.centerY, this.plazaRadius, 0, Math.PI * 2)
    ctx.fill()
    
    // Borde de la plaza
    ctx.strokeStyle = '#8b6914'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(this.centerX, this.centerY, this.plazaRadius, 0, Math.PI * 2)
    ctx.stroke()
    
    // Fuente central
    ctx.fillStyle = '#5dade2'
    ctx.beginPath()
    ctx.arc(this.centerX, this.centerY, 20, 0, Math.PI * 2)
    ctx.fill()
    
    // Árboles alrededor de la plaza
    const treePositions = [
      { angle: 0, distance: 50 },
      { angle: Math.PI / 2, distance: 50 },
      { angle: Math.PI, distance: 50 },
      { angle: 3 * Math.PI / 2, distance: 50 }
    ]
    
    treePositions.forEach(pos => {
      const x = this.centerX + Math.cos(pos.angle) * pos.distance
      const y = this.centerY + Math.sin(pos.angle) * pos.distance
      
      // Copa del árbol
      ctx.fillStyle = '#27ae60'
      ctx.beginPath()
      ctx.arc(x, y, 12, 0, Math.PI * 2)
      ctx.fill()
      
      // Tronco
      ctx.fillStyle = '#8b4513'
      ctx.fillRect(x - 3, y + 8, 6, 10)
    })
  }

  getLocationName(x, y) {
    const dx = x - this.centerX
    const dy = y - this.centerY
    const distance = Math.sqrt(dx * dx + dy * dy)
    
    if (distance <= this.plazaRadius) {
      return 'Plaza 24 de Septiembre'
    }
    
    let ringName = 'Centro'
    for (let i = 0; i < this.rings.length; i++) {
      if (distance <= this.rings[i].radius + 100) {
        ringName = this.rings[i].name
        break
      }
    }
    
    return ringName
  }

  isOnRoad(x, y) {
    const dx = x - this.centerX
    const dy = y - this.centerY
    const distance = Math.sqrt(dx * dx + dy * dy)
    
    // No se puede entrar a la plaza
    if (distance <= this.plazaRadius + 20) {
      return false
    }
    
    // Dentro del primer anillo - verificar cuadrícula
    if (distance <= this.rings[0].radius + 50) {
      return this.isOnGridStreet(x, y)
    }
    
    // Verificar si está en algún anillo
    for (let ring of this.rings) {
      const distToRing = Math.abs(distance - ring.radius)
      if (distToRing <= this.roadWidth / 2 + 10) {
        return true
      }
    }
    
    // Verificar si está en alguna radial (fuera del 1er anillo)
    if (distance > this.rings[0].radius - 50) {
      for (let radial of this.radials) {
        const angle = Math.atan2(dy, dx)
        let angleDiff = Math.abs(angle - radial.angle)
        if (angleDiff > Math.PI) angleDiff = 2 * Math.PI - angleDiff
        
        const perpDistance = distance * Math.sin(angleDiff)
        if (Math.abs(perpDistance) <= this.roadWidth / 2 + 10) {
          return true
        }
      }
    }
    
    return false
  }

  isOnGridStreet(x, y) {
    const gridRadius = this.rings[0].radius - 50
    const numStreets = 6
    const spacing = (gridRadius * 2) / numStreets
    const halfWidth = this.gridStreetWidth / 2 + 10
    
    const relX = x - this.centerX
    const relY = y - this.centerY
    
    // Verificar calles horizontales
    for (let i = -numStreets / 2; i <= numStreets / 2; i++) {
      const streetY = i * spacing
      if (Math.abs(relY - streetY) <= halfWidth) {
        return true
      }
    }
    
    // Verificar calles verticales
    for (let i = -numStreets / 2; i <= numStreets / 2; i++) {
      const streetX = i * spacing
      if (Math.abs(relX - streetX) <= halfWidth) {
        return true
      }
    }
    
    return false
  }
}
