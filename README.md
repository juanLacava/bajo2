# Bajo Coach IA

App local para practicar bajo electrico con entregas grabadas, analisis de pitch con `ffmpeg` + `aubio`, feedback pedagogico y panel de profesor.

Memoria persistente del proyecto:
- [PERSISTENT_MEMORY.md](/home/juan/Desktop/bajo/PERSISTENT_MEMORY.md)

## Requisitos

- Node.js 20 o superior.
- ffmpeg.
- aubio.

Verificacion:

```bash
node -v
ffmpeg -version
aubio pitch --help
npm run check
```

## Ejecutar

```bash
npm start
```

Abrir:

```text
http://127.0.0.1:5173
```

## Modo demo para probar la app sin autenticacion

Si queres testear primero el flujo como alumno o profesor sin cerrar Auth:

```bash
DEMO_MODE=true npm start
```

Con eso:

- se desactiva el login real;
- se ignoran las variables de Supabase aunque esten cargadas en tu shell;
- aparece un selector de usuarios demo en la portada;
- podes entrar como `Profesor Demo`, `Juan` o `Lucia`;
- el profesor demo puede crear alumnos locales nuevos;
- el estado se guarda en `data/app-state.json`.

## Docker

La app se empaqueta en una imagen con `ffmpeg` y `aubio` preinstalados.

Build:

```bash
docker build -t bajo-coach-ia:latest .
```

Run en modo demo (sin Supabase, persistencia en volumen):

```bash
docker run -d --name bajo-coach \
  -e DEMO_MODE=true \
  -p 5173:5173 \
  -v bajo-uploads:/app/uploads \
  -v bajo-data:/app/data \
  -v bajo-podcasts:/app/podcasts \
  bajo-coach-ia:latest
```

Run con Supabase: completar `.env` siguiendo `.env.example` y usar `--env-file .env` en lugar de `-e DEMO_MODE=true`.

### docker compose

`docker-compose.yml` ya define volúmenes nombrados, lectura de `.env` y bind opcional para la biblioteca local de Guitar Pro:

```bash
docker compose up -d
```

Para usar la biblioteca local de archivos GP:

```bash
GP_LIBRARY_HOST=/ruta/host/a/mis/gp docker compose up -d
```

Healthcheck: `GET /api/config` cada 30 s. `docker ps` muestra `(healthy)` cuando el server respondió 200.

## Analisis de audio

El flujo real es:

```text
Grabacion del alumno
↓
POST /api/analyze
↓
ffmpeg convierte a WAV mono 44.1 kHz
↓
aubio detecta pitch
↓
el backend agrupa notas y calcula puntajes
↓
se genera feedback pedagogico
```

La evaluacion automatica ahora considera:

- alineacion de la toma contra el inicio real del alumno, no solo contra el segundo 0;
- afinacion en cents por nota y error medio de afinacion;
- completitud del ejercicio, notas faltantes y ataques extra;
- error de entrada, duracion y estabilidad entre ataques;
- limpieza segun estabilidad de pitch, confianza de nota y ruido/duplicados;
- feedback con evidencia tecnica y correccion especifica.

## Modo multiusuario con Supabase

La app ahora soporta dos modos:

```text
Sin SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY:
- fallback local con JSON en disco

Con SUPABASE_URL + SUPABASE_ANON_KEY + SUPABASE_SERVICE_ROLE_KEY:
- login real con Supabase Auth
- usuarios, progreso y entregas en Supabase
- archivos GP/MusicXML opcionales en Supabase Storage
- audios de entregas en Supabase Storage
- base multiusuario persistida en Supabase
- modo real profesor-alumno mediante asignaciones
```

### Preparacion en Supabase

1. Crear un proyecto en Supabase.
2. Ejecutar el SQL de [supabase/schema.sql](/home/juan/Desktop/bajo/supabase/schema.sql).
3. Crear un bucket de Storage llamado `submission-audio`.
4. Opcional: crear un bucket de Storage llamado `gp-library` para archivos `.gp`, `.gp3`, `.gp4`, `.gp5`, `.gpx`, `.xml`, `.musicxml` y `.tex`.
5. Copiar variables de `.env.example`.
6. Iniciar el backend con esas variables.

### Modo real: asignacion profesor-alumno

La tabla `teacher_students` define que alumnos puede ver cada profesor.

- un profesor solo ve entregas de alumnos asignados;
- un profesor solo puede revisar entregas de alumnos asignados;
- la UI de profesor permite asignar alumnos desde la app;
- la UI de profesor permite crear alumnos nuevos desde la app.

Para que un profesor pueda entrar:

1. crear usuario en Supabase Auth;
2. o insertar su perfil en `profiles` con `role = 'teacher'`;
3. o incluir su email en `TEACHER_EMAILS` para promocion automatica al iniciar sesion.

Ejemplo:

```sql
insert into public.profiles (id, email, name, role)
values (
  'UUID_DEL_USUARIO_AUTH',
  'profe@demo.com',
  'Profesor Demo',
  'teacher'
);
```

Ejemplo:

```bash
SUPABASE_URL=https://tu-proyecto.supabase.co \
SUPABASE_ANON_KEY=tu_anon_key \
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key \
SUPABASE_AUDIO_BUCKET=submission-audio \
SUPABASE_GP_BUCKET=gp-library \
TEACHER_EMAILS=profe@demo.com \
npm start
```

Si existe `GROQ_API_KEY`, el backend usa Groq para redactar el feedback. Si no existe, intenta usar `OPENAI_API_KEY`. Si no hay ninguna API key, usa feedback local basado en reglas.

Ejemplo con Groq:

```bash
GROQ_API_KEY=tu_api_key npm start
```

Opcional:

```bash
GROQ_MODEL=openai/gpt-oss-120b GROQ_API_KEY=tu_api_key npm start
```

Ejemplo con OpenAI:

```bash
OPENAI_API_KEY=tu_api_key npm start
```

Opcional:

```bash
OPENAI_MODEL=gpt-4.1-mini OPENAI_API_KEY=tu_api_key npm start
```

Prioridad de proveedores:

```text
GROQ_API_KEY
↓
OPENAI_API_KEY
↓
feedback local
```

## Samples MIDI

La reproduccion MIDI de la app intenta cargar SoundFonts reales desde MIDI.js Soundfonts:

- Fuente: https://gleitz.github.io/midi-js-soundfonts/
- SoundFont usado: FluidR3 GM.
- Licencia indicada por el proyecto: Creative Commons Attribution 3.0.

Si no se pueden cargar los samples remotos, la app usa un sintetizador local como fallback.

## AlphaTab

La app también incorpora AlphaTab para abrir archivos Guitar Pro y MusicXML propios:

- Cargá archivos `.gp3`, `.gp4`, `.gp5`, `.gpx`, `.gp`, `.xml` o `.musicxml`.
- La vista renderiza la partitura y permite reproducirla dentro del navegador.
- Por licencia y copyright, la app no incluye transcripciones comerciales ya resueltas; hay que cargar archivos propios.

## Limitaciones del MVP

- El detector funciona mejor con bajo grabado claro, una nota a la vez y poco ruido.
- La estimacion de tempo es aproximada.
- No compara todavia contra tablaturas completas por compas.
- Los profesores deben existir en Supabase Auth y tener su fila en `profiles` con `role = 'teacher'`.

## Proximos pasos

- Comparar contra ejercicios esperados por compas.
- Mejorar pitch detection con analisis por onsets.
- Agrupacion rítmica en el pentagrama (clave de fa).
- Modularización del frontend para facilitar mantenimiento.
