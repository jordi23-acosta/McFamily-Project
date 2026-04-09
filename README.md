# McFamily Project 🏥👨‍👩‍👧

Plataforma integral de apoyo para familias con niños hospitalizados. Incluye una app móvil Android para cuidadores y niños, y un panel web para trabajadores sociales. Backend compartido en Firebase.

## Proyectos

### 📱 Móvil — McFamily Android (`movile/`)
App Android para familias con niños hospitalizados. Check-in emocional, agenda médica, memoria digital, chatbot de apoyo y juegos para niños.

- Kotlin + Jetpack Compose
- Firebase Authentication + Firestore
- Hilt (inyección de dependencias)
- TensorFlow Lite (clasificador de emociones)
- Arquitectura MVVM + Clean Architecture

### 🌐 Web — McCare Panel (`web/`)
Panel web para trabajadores sociales. Gestión de familias, registro con evaluación socioeconómica, dashboard de métricas, alertas y publicación de anuncios.

- Vanilla JS + HTML/CSS
- Node.js + Express (backend)
- Firebase Admin SDK

## Estructura

```
McFamily-Project/
├── movile/   # App Android (Kotlin + Jetpack Compose)
└── web/      # Panel web para trabajadores sociales (JS + Node.js)
```
