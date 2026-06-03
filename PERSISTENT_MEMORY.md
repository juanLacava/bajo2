# Persistent Memory

## Proyecto

- Nombre: `Bajo Coach IA`
- Ubicacion: `/home/juan/Desktop/bajo`
- Tipo: app web local para aprendizaje de bajo electrico
- Stack:
  - frontend: `index.html`, `styles.css`, `app.js`
  - backend: `server.js`
  - analisis de audio: `ffmpeg` + `aubio`
  - feedback IA opcional: `Groq` u `OpenAI`
  - persistencia local fallback: `data/app-state.json`
  - persistencia real: `Supabase Auth`, tablas SQL y Storage

## Arranque

El servidor carga `.env` automaticamente desde `server.js`, asi que normalmente alcanza con:

```bash
cd /home/juan/Desktop/bajo
npm start
```

Si el puerto `5173` esta ocupado:

```bash
lsof -i :5173
kill -9 PID
npm start
```

No guardar claves reales en esta memoria. Las claves viven en `.env`.

## Supabase

Variables usadas:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_AUDIO_BUCKET=submission-audio`
- `SUPABASE_GP_BUCKET=gp-library`
- `TEACHER_EMAILS`

Buckets esperados:

- `submission-audio`: audios de entregas
- `gp-library`: archivos Guitar Pro / MusicXML para AlphaTab

La biblioteca GP funciona asi:

- si `SUPABASE_GP_BUCKET` esta configurado y Supabase esta activo, `/api/gp-files` lista archivos desde Supabase Storage;
- si no, cae a la carpeta local `/home/juan/Descargas/gp`;
- `/api/gp-file` descarga el archivo elegido y el frontend lo carga en AlphaTab;
- extensiones permitidas: `.gp`, `.gp3`, `.gp4`, `.gp5`, `.gpx`, `.xml`, `.musicxml`, `.tex`.

## Funcionalidad Alumno

- ver 22 lecciones;
- ver objetivo, contenido, desarrollo pedagogico, errores comunes y criterio de avance;
- escuchar/ver guion de podcast por clase;
- exportar guion para NotebookLM con instrucciones de español latino, tono docente, calido y natural;
- reproducir audios externos por clase si existen en `podcasts/NN-podcast.mp3`;
- Web Speech queda como respaldo porque puede sonar automatico o elegir acentos incorrectos segun el navegador;
- practicar ejercicio tecnico de la clase;
- reproducir `MIDI bajo` del ejercicio tecnico desde `lesson.tab`, aunque el repertorio comercial no tenga tab generada;
- ver repertorio sugerido por clase con canciones reales;
- cargar archivos GP/MusicXML en AlphaTab;
- ver pistas separadas, aislar pista con `Ver`, mutear/activar cada pista;
- reproducir AlphaTab con cursor y desplazamiento de partitura;
- grabar audio o subir archivo de audio;
- borrar manualmente la toma cargada/grabada antes de analizar o reenviar;
- ver medidor de nivel del microfono en vivo para detectar entrada silenciosa o demasiado baja;
- analizar entrega tecnica con backend;
- recibir feedback automatico;
- enviar entrega al profesor con audio asociado;
- reproducir el audio de entregas desde el detalle cuando existe.

## Funcionalidad Profesor

- ver entregas enviadas;
- revisar detalle tecnico;
- aprobar clase;
- pedir repeticion;
- asignar alumnos;
- crear alumnos desde la app cuando Supabase esta activo.

## Regla Importante de Producto

Las canciones comerciales sugeridas son repertorio extra para practicar con AlphaTab y archivos GP/MusicXML propios.

La correccion IA sigue evaluando la entrega tecnica de cada clase, no transcripciones comerciales. No incluir tabs comerciales en el codigo.

## AlphaTab

Integracion actual:

- CDN: `@coderline/alphatab`
- SoundFont: `sonivox.sf2`
- panel `Biblioteca GP` lista archivos locales o Supabase;
- panel `Pistas` lista todas las pistas reales del archivo;
- `Ver` renderiza una pista o todas;
- `Mutear/Activar` usa `changeTrackMute`;
- el visor tiene scroll interno y cursor animado.

La biblioteca GP permite cargar archivos propios para practicar sobre pistas reales, aunque el análisis IA se centra en el ejercicio técnico de la lección.

## Analisis de Audio

Pipeline:

```text
audio
-> ffmpeg
-> wav mono 44.1 kHz
-> aubio pitch
-> aubio onset
-> segmentacion por eventos
-> comparacion contra patron esperado
-> puntajes
-> feedback local o LLM
```

Metricas:

- `Tiempo`
- `Notas`
- `Duracion`
- `Limpieza`
- `Consistencia`
- `Groove`

La evaluacion automatica fue reforzada:

- segmenta por onsets y pitch estable;
- fusiona ataques duplicados muy cercanos de la misma nota;
- alinea la comparacion al inicio real de la toma mediante `timingOffsetMs`;
- compara afinacion en cents usando `midiFloat`, no solo nota redondeada;
- calcula completitud, notas faltantes, ataques extra, error de entrada, error de duracion, estabilidad y confianza de pitch;
- incorpora estadisticas reales de señal (`meanVolumeDb`, `maxVolumeDb`, `dynamicRangeDb`, saturacion y toma demasiado baja) para que limpieza y feedback dependan del audio grabado;
- los puntajes de duracion/consistencia/groove evitan pisos rigidos altos, asi dos tomas malas pero distintas no devuelven los mismos numeros;
- `Tiempo` y `Groove` tambien consideran duracion total esperada vs real (`performanceDurationErrorMs`) y cobertura de ataques (`attackCoverage`), para que una toma incompleta larga y una incompleta corta no puntuen igual;
- la UI muestra `takeFingerprint`, una huella derivada de duracion, volumen, muestras, onsets y pitch; si no cambia entre grabaciones, el navegador esta entregando practicamente la misma senal;
- la UI tambien muestra ID/tamano/duracion de la toma del navegador y `clientTakeId` devuelto por backend para confirmar que se analiza el blob nuevo;
- el feedback local/LLM usa evidencia tecnica y una correccion concreta segun la metrica mas debil.

Datos tecnicos disponibles:

- `tempoDetected`
- `notes`
- `onsetsDetected`
- `comparison.pairs`
- `metrics.noteAccuracy`
- `metrics.completion`
- `metrics.meanPitchErrorCents`
- `metrics.meanOnsetErrorMs`
- `metrics.meanDurationErrorMs`
- `metrics.pitchInstability`
- `metrics.pitchConfidence`
- `metrics.timingOffsetMs`
- `issues`

## Audio de Entregas

- `/api/analyze` devuelve `audioPath` junto con puntajes, feedback y detalle tecnico.
- En Supabase, el audio analizado se sube a Storage en `submission-audio` bajo `submissions/{studentId}/{uuid}.{ext}`.
- En fallback local, el audio queda referenciado como `local/{uuid}.{ext}` dentro de `uploads/`.
- `/api/submissions` guarda ese `audioPath` en la entrega.
- `/api/submissions/:id/audio` sirve el audio al alumno dueño o al profesor asignado.
- El frontend carga ese endpoint con `fetch` y headers de Auth/demo, crea un Blob URL y lo reproduce en el detalle de entrega.
- Los WAV temporales generados para analisis se eliminan cuando no son el audio original persistido.

## Archivos Clave

- `index.html`
- `styles.css`
- `app.js`
- `server.js`
- `podcasts/README.md`
- `README.md`
- `.env.example`
- `supabase/schema.sql`
- `data/app-state.json`

## Validacion

Comandos rapidos:

```bash
cd /home/juan/Desktop/bajo
node --check app.js
node --check server.js
npm run check
```

## Estado Reciente

- `.env` se carga automaticamente desde `server.js`;
- `SUPABASE_URL` debe apuntar al project ref real, no al placeholder;
- bucket GP esperado: `gp-library`;
- bucket de audios esperado: `submission-audio`;
- las entregas nuevas guardan `audio_path` cuando vienen de un analisis con audio;
- la biblioteca GP puede venir de Supabase Storage;
- si no aparecen temas, probar `http://localhost:5173/api/gp-files`;
- si no hay servidor, revisar `lsof -i :5173`.
- la teoria musical paralela tiene 22 clases con objetivo, conceptos, aplicacion al bajo, entrenamiento auditivo y mini tarea; el campo visible de aplicacion es `apply` en `frontend/theory-data.js` y se mantiene sincronizado con `linux-app/frontend/theory-data.js`.
- la pestaña interna `Teoría Musical` alterna `instrument-content`/`theory-content` mediante `lessonMode` y `data-lesson-mode`; no usa el mismo `data-view` de las pestañas globales Alumno/Profesor.
- cada clase de teoria incluye `readingExercises`: dos ejercicios progresivos de lectura musical en clave de fa, ritmo, cifrado o analisis segun la clase.

## Regla de Mantenimiento

Cada vez que cambie algo importante en producto, flujo, infraestructura o comandos:

1. actualizar este archivo;
2. actualizar `README.md` si afecta arranque o configuracion;
3. no guardar secretos en esta memoria;
4. validar `app.js` y `server.js`.
