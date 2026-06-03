# Propuesta de Mejoras - Bajo Coach IA

Este documento detalla las áreas de mejora identificadas y el plan de acción para optimizar el proyecto **Bajo Coach IA**.

## 1. Unificación de Arquitectura (Deduplicación)

### Problema
Actualmente, la carpeta `linux-app/` contiene copias casi idénticas de `app.js`, `server.js`, `frontend/`, `lib/` y `shared/`. Esto duplica el esfuerzo de mantenimiento y facilita la introducción de bugs divergentes.

### Propuesta
- Convertir `linux-app` en un **wrapper ligero**.
- Configurar Electron para que apunte a los archivos en la raíz o utilizar un proceso de build que genere un único artefacto.
- Mover toda la lógica compartida a un directorio unificado (ej. `src/` o mantener la raíz limpia).

## 2. Modularización del Frontend

### Problema
El archivo `app.js` tiene casi 4000 líneas. Gestiona eventos de UI, llamadas a API, estado de la aplicación, lógica de MIDI, AlphaTab y más.

### Propuesta
Dividir `app.js` en módulos funcionales dentro de `frontend/modules/`:
- `ui-controller.js`: Manejo de vistas, pestañas y elementos del DOM (usando `app-dom.js`).
- `lesson-manager.js`: Lógica de carga de lecciones, teoría y progreso.
- `audio-manager.js`: Gestión de grabación, análisis y reproducción (integrando `app-recording.js`).
- `midi-service.js`: Lógica de reproducción MIDI y metrónomo (refactorizando `app-midi.js`).
- `submission-service.js`: Comunicación con el backend para entregas y feedback.
- `state.js`: Centralizar el estado de la aplicación (unificando `app-state.js` y el estado local de `app.js`).

## 3. Mejora del Backend (`server.js`)

### Problema
El servidor actual usa `node:http` directamente. Aunque es ligero, se vuelve difícil de escalar a medida que se agregan más rutas y validaciones.

### Propuesta
- Implementar un sistema de ruteo más estructurado.
- Separar los "controllers" de la lógica de servidor (ej. `api/analysis.js`, `api/submissions.js`).
- Mejorar el manejo de errores y códigos de estado HTTP.
- Fortalecer la seguridad en las rutas que interactúan con Supabase.

## 4. Pipeline de Análisis de Audio

### Problema
La integración con `aubio` y `ffmpeg` mediante `spawn` es funcional pero sensible a fallos de entorno y falta de feedback detallado durante el proceso.

### Propuesta
- Crear un `AudioAnalysisService` robusto con mejores logs y manejo de timeouts.
- Implementar caché de resultados para análisis idénticos (usando el `takeFingerprint` ya existente).
- Mejorar la detección de onsets permitiendo ajustes dinámicos basados en la señal de entrada.

## 5. Calidad de Código y Herramientas

### Propuesta
- **Linter/Formatter**: Configurar ESLint y Prettier para asegurar consistencia.
- **Tests**: Ampliar la cobertura de tests en `lib/` y añadir tests de integración para el flujo de análisis.
- **Build Step (Opcional)**: Introducir Vite para el desarrollo y producción, permitiendo usar ES Modules de forma nativa sin depender de la estructura de archivos del servidor.

---

¿Por cuál de estas áreas te gustaría comenzar? Mi recomendación es empezar con la **Unificación de Arquitectura** para detener la duplicación de código, seguida de la **Modularización de `app.js`**.
