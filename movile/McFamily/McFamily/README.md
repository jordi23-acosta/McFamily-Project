# McFamily 🏥👨‍👩‍👧

Aplicación Android de acompañamiento para familias con niños hospitalizados. Desarrollada con **Jetpack Compose**, McFamily ofrece herramientas de bienestar emocional, organización médica y actividades interactivas para hacer más llevadera la estancia hospitalaria.

---

## ¿Qué es McFamily?

McFamily nació con el objetivo de apoyar a dos personas clave durante una hospitalización: el **cuidador** (papá, mamá o tutor) y el **niño**. Cada uno tiene su propia interfaz adaptada a sus necesidades, conectadas en tiempo real a través de Firebase.

---

## Funcionalidades

### Para el cuidador (adulto)
- **Check-in emocional** — Registro diario de estado de ánimo, sueño, energía y estrés
- **Agenda médica** — Gestión de citas: consultas, laboratorios, terapias, cirugías y seguimientos
- **Diario de memorias** — Álbum digital con fotos y etiquetas para documentar el proceso
- **Chatbot de apoyo** — Asistente conversacional con respuestas rápidas
- **Recursos de ayuda** — Materiales categorizados: salud, apoyo emocional y financiero
- **Minijuegos multijugador** — Juega con tu hijo desde la app en tiempo real
- **Perfil familiar** — Información del niño, diagnóstico, habitación y fecha de ingreso

### Para el niño
- **Inicio amigable** — Interfaz colorida y sencilla diseñada para niños
- **Lienzo de dibujo** — Canvas libre para expresarse creativamente
- **Diario personal** — Espacio para escribir sus pensamientos
- **Detección de emociones** — Clasificación facial en tiempo real con TensorFlow Lite
- **Minijuegos multijugador** — Gato (Tic-Tac-Toe), Timbiriche y Memorama con el cuidador

---

## Tech Stack

| Categoría | Tecnología |
|---|---|
| Lenguaje | Kotlin |
| UI | **Jetpack Compose** + Material Design 3 |
| Arquitectura | Clean Architecture (Domain / Data / Presentation) |
| Inyección de dependencias | Dagger Hilt |
| Backend | Firebase Auth, Firestore, Cloud Storage |
| Tiempo real | Firestore (salas de juego multijugador) |
| Machine Learning | TensorFlow Lite (clasificación de emociones faciales) |
| Cámara | CameraX |
| Navegación | Navigation Compose (grafos por rol) |
| Async | Kotlin Coroutines + Flow |
| Min SDK | 26 (Android 8.0) |
| Target SDK | 36 |

---

## Arquitectura

```
McFamily/
├── data/
│   ├── firebase/       # Constantes y configuración Firebase
│   ├── model/          # DTOs y mappers (Firebase ↔ Domain)
│   └── repository/     # Implementaciones de repositorios
├── domain/
│   ├── model/          # Modelos de negocio
│   └── repository/     # Interfaces de repositorios
├── presentation/
│   ├── screens/        # Pantallas del adulto (Home, Agenda, Wellness, etc.)
│   ├── child/          # Pantallas del niño (Home, Dibujo, Diario, Juegos)
│   ├── navigation/     # NavHost con enrutamiento por rol
│   └── theme/          # Colores, tipografía y temas
├── di/                 # Módulos Hilt
└── ml/                 # Clasificador de emociones con TFLite
```

---

## Minijuegos multijugador

Los juegos funcionan con salas en tiempo real usando Firestore. Un jugador crea la sala y comparte el código de 4 letras; el otro se une y el juego comienza.

- **Gato (Tic-Tac-Toe)** — Clásico tablero 3x3
- **Timbiriche (Dots & Boxes)** — Grid 4x4 para trazar líneas y capturar cajas
- **Memorama** — 16 pares de emojis para encontrar entre dos jugadores

---

## Requisitos para compilar

1. Android Studio Hedgehog o superior
2. JDK 17
3. Archivo `google-services.json` configurado con tu proyecto Firebase
4. Firebase habilitado con: Authentication (Email/Password), Firestore y Storage

---

## Instalación

```bash
git clone https://github.com/jordi23-acosta/McFamily.git
cd McFamily
# Abre el proyecto en Android Studio y ejecuta en un dispositivo o emulador con API 26+
```

---

## Hecho con Jetpack Compose

Toda la UI está construida con **Jetpack Compose**, el toolkit moderno de Android para interfaces declarativas. Esto permite:

- Componentes reutilizables y composables
- Temas dinámicos con Material Design 3
- Animaciones fluidas y navegación reactiva
- Menos código, más legibilidad

---

## Licencia

Este proyecto fue desarrollado con fines académicos.
