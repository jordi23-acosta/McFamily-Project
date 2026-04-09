# McCare Family — Plataforma Web de Trabajo Social

Plataforma web para trabajadoras sociales de McCare Family, una casa de acogida para familias con niños en tratamiento médico pediátrico. Permite gestionar familias, calcular índices de vulnerabilidad, publicar anuncios y monitorear alertas.

## Demo

> ✅ Desplegada en Firebase Hosting

🌐 [McCare Family - Trabajo Social](https://mccarefamily.web.app)

**Credenciales de acceso:**
- Correo: `codegolden29@gmail.com`
- Contraseña: `12345678`

## Funcionalidades

- **Dashboard** — métricas en tiempo real: familias activas, ocupación, bienestar, alertas críticas
- **Gestión de Familias** — registro, búsqueda y filtrado por estado
- **Registro de Familia** — formulario de 4 pasos con cálculo automático de índice de vulnerabilidad (MCDA)
- **Alertas** — familias que requieren atención inmediata, con opciones para agendar citas con psicólogo y recomendar actividades
- **Anuncios** — publicación de anuncios con imagen que aparecen en la app móvil de las familias
- **Perfil** — datos del administrador persistidos en Firestore

## Índice de Vulnerabilidad (MCDA)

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

## Tecnologías

- HTML + CSS + JavaScript (vanilla)
- Node.js + Express
- Firebase Firestore (base de datos)
- Firebase Auth (autenticación)
- Firebase Hosting (despliegue)

## Estructura

```
mccare-web/
├── public/
│   ├── index.html      # Estructura HTML
│   ├── styles.css      # Estilos
│   ├── app.js          # Lógica JavaScript
│   ├── logo.png        # Logo del sistema
│   └── bg-login.png    # Fondo del login
├── src/
│   ├── server.js       # Servidor Express
│   └── routes/         # Endpoints API
├── config/
│   └── firebase.js     # Configuración Firebase Admin
└── firebase.json       # Configuración Firebase Hosting
```

## Instalación local

```bash
git clone https://github.com/jordi23-acosta/McCare-Family.git
cd McCare-Family
npm install
```

Agrega el archivo `config/serviceAccountKey.json` con las credenciales de Firebase Admin SDK (descárgalo desde Firebase Console → Configuración → Cuentas de servicio).

```bash
npm start
```

## Conexión con App Móvil

La web y la app Android comparten el mismo proyecto Firebase. Al aceptar una familia se generan credenciales para que el cuidador inicie sesión en la app móvil. Los anuncios publicados desde la web aparecen automáticamente en la app leyendo la colección `announcements` de Firestore.
