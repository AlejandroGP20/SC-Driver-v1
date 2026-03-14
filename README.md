# 🚗 Santa Cruz City Driver

Juego de mundo abierto 2D ambientado en Santa Cruz de la Sierra - "La Ciudad de los Anillos"

## 🎮 Características

- Mundo abierto con los 4 anillos de Santa Cruz
- 12+ avenidas radiales principales
- Vista top-down (desde arriba)
- Controles de teclado y táctiles (móvil)
- Sistema de física de conducción realista
- HUD con velocímetro y ubicación

## 🚀 Instalación

```bash
npm install
```

## 💻 Desarrollo

```bash
npm run dev
```

Abre http://localhost:3000

## 📱 Build para móvil (Capacitor)

```bash
npm run build
npx cap add android
npx cap add ios
npx cap sync
npx cap open android
npx cap open ios
```

## 🎮 Controles

### Teclado
- ⬆️ / W: Acelerar
- ⬇️ / S: Frenar/Reversa
- ⬅️ / A: Girar izquierda
- ➡️ / D: Girar derecha

### Móvil
- Joystick virtual: Dirección y aceleración
- Botón rojo: Freno

## 🗺️ Mapa

El juego incluye una versión simplificada de Santa Cruz con:
- 4 anillos concéntricos
- 12 avenidas radiales principales
- Plaza 24 de Septiembre en el centro

## 🔧 Stack Tecnológico

- Vue 3 (Composition API)
- Canvas API para renderizado
- Capacitor para deployment móvil
- Vite como bundler
