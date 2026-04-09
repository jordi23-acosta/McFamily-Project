# McFamily Project 

Plataforma integral de apoyo para familias con niños hospitalizados. Incluye una app móvil Android para cuidadores y niños, y un panel web para trabajadores sociales. Backend compartido en Firebase.

---

## Proyectos

| Proyecto | Descripción | Stack |
|---|---|---|
| 📱 `movile/` | App Android para familias | Kotlin + Jetpack Compose |
| 🌐 `web/` | Panel web para trabajadores sociales | Vanilla JS + Node.js |

---

## 🌐 McCare Family — Panel Web de Trabajo Social

Plataforma web para trabajadoras sociales de McCare Family. Permite gestionar familias, calcular índices de vulnerabilidad, publicar anuncios y monitorear alertas.

### Demo

> ✅ Desplegada en Firebase Hosting  
> 🌐 [McCare Family - Trabajo Social](https://mccarefamily.web.app)

**Credenciales de acceso:**
- Correo: `codegolden29@gmail.com`
- Contraseña: `12345678`

### Funcionalidades

- **Dashboard** — métricas en tiempo real: familias activas, ocupación, bienestar, alertas críticas
- **Gestión de Familias** — registro, búsqueda y filtrado por estado
- **Registro de Familia** — formulario de 4 pasos con cálculo automático de índice de vulnerabilidad (MCDA)
- **Alertas** — familias que requieren atención inmediata, con opciones para agendar citas con psicólogo y recomendar actividades
- **Anuncios** — publicación de anuncios con imagen que aparecen en la app móvil de las familias
- **Perfil** — datos del administrador persistidos en Firestore

### Índice de Vulnerabilidad (MCDA)

Modelo multicriterio con escala 0–10:

| Criterio | Peso |
|---|---|
| Nivel socioeconómico | 20% |
| Severidad del diagnóstico | 20% |
| Distancia desde origen | 15% |
| Red de apoyo familiar | 15% |
| Hogar monoparental | 10% |
| Duración del tratamiento | 10% |
| Edad del niño | 10% |

- 8–10: Crítico
- 6–7.9: Requiere atención
- 4–5.9: Estable
- 0–3.9: Bien

### Tecnologías

- HTML + CSS + JavaScript (vanilla)
- Node.js + Express
- Firebase Firestore, Auth y Hosting

### Estructura

```
web/mccare-web/
├── public/
│   ├── index.html      # Estructura HTML
│   ├── styles.css      # Estilos
│   ├── app.js          # Lógica JavaScript
│   ├── logo.png
│   └── bg-login.png
├── src/
│   ├── server.js       # Servidor Express
│   └── routes/         # Endpoints API
├── config/
│   └── firebase.js     # Configuración Firebase Admin
└── firebase.json
```

### Instalación local

```bash
cd web/mccare-web/mccare-web
npm install
```

Agrega `config/serviceAccountKey.json` con las credenciales de Firebase Admin SDK.

```bash
npm start
```

---

## 📱 McFamily — App Android

Aplicación de acompañamiento para familias con niños hospitalizados. Desarrollada con Jetpack Compose, ofrece herramientas de bienestar emocional, organización médica y actividades interactivas para hacer más llevadera la estancia hospitalaria.

### Funcionalidades

#### Para el cuidador (adulto)
- **Check-in emocional** — Registro diario de estado de ánimo, sueño, energía y estrés
- **Agenda médica** — Gestión de citas: consultas, laboratorios, terapias, cirugías y seguimientos
- **Diario de memorias** — Álbum digital con fotos y etiquetas
- **Chatbot de apoyo** — Asistente conversacional con respuestas rápidas
- **Recursos de ayuda** — Materiales categorizados: salud, apoyo emocional y financiero
- **Minijuegos multijugador** — Juega con tu hijo desde la app en tiempo real
- **Perfil familiar** — Información del niño, diagnóstico, habitación y fecha de ingreso

#### Para el niño
- **Interfaz amigable** — Diseño colorido y sencillo adaptado para niños
- **Lienzo de dibujo** — Canvas libre para expresarse creativamente
- **Diario personal** — Espacio para escribir sus pensamientos
- **Detección de emociones** — Clasificación facial en tiempo real con TensorFlow Lite
- **Minijuegos multijugador** — Gato, Timbiriche y Memorama con el cuidador

### Tech Stack

| Categoría | Tecnología |
|---|---|
| Lenguaje | Kotlin |
| UI | Jetpack Compose + Material Design 3 |
| Arquitectura | Clean Architecture (Domain / Data / Presentation) |
| Inyección de dependencias | Dagger Hilt |
| Backend | Firebase Auth, Firestore, Cloud Storage |
| Tiempo real | Firestore (salas de juego multijugador) |
| Machine Learning | TensorFlow Lite (clasificación de emociones faciales) |
| Cámara | CameraX |
| Navegación | Navigation Compose (grafos por rol) |
| Async | Kotlin Coroutines + Flow |
| Min SDK | 26 (Android 8.0) |

### Estructura

```
movile/McFamily/McFamily/
├── data/
│   ├── firebase/       # Constantes y configuración Firebase
│   ├── model/          # DTOs y mappers
│   └── repository/     # Implementaciones de repositorios
├── domain/
│   ├── model/          # Modelos de negocio
│   └── repository/     # Interfaces de repositorios
├── presentation/
│   ├── screens/        # Pantallas del adulto
│   ├── child/          # Pantallas del niño
│   ├── navigation/     # NavHost con enrutamiento por rol
│   └── theme/
├── di/                 # Módulos Hilt
└── ml/                 # Clasificador de emociones con TFLite
```

### Minijuegos multijugador

Los juegos funcionan con salas en tiempo real usando Firestore. Un jugador crea la sala y comparte el código de 4 letras; el otro se une y el juego comienza.

- **Gato (Tic-Tac-Toe)** — Tablero 3x3
- **Timbiriche (Dots & Boxes)** — Grid 4x4
- **Memorama** — 16 pares de emojis entre dos jugadores

### Requisitos para compilar

1. Android Studio Hedgehog o superior
2. JDK 17
3. Archivo `google-services.json` en `app/`
4. Firebase habilitado con: Authentication, Firestore y Storage

```bash
cd movile/McFamily/McFamily
# Abre el proyecto en Android Studio y ejecuta en un dispositivo o emulador con API 26+
```

---

## 🔗 Conexión entre proyectos

La web y la app Android comparten el mismo proyecto Firebase. Al aceptar una familia desde el panel web se generan credenciales para que el cuidador inicie sesión en la app móvil. Los anuncios publicados desde la web aparecen automáticamente en la app leyendo la colección `announcements` de Firestore.

---

## Documentación

📄 [Manual de Usuario](docs/Manual_de_usos.pdf)

---

## Licencia

Este proyecto fue desarrollado con fines académicos.
