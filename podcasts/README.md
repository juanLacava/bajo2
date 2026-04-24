# Podcasts

Guarda aca los audios finales generados externamente o con Coqui XTTS para cada leccion.

Nombres esperados:

```text
01-podcast.mp3
02-podcast.mp3
03-podcast.mp3
...
22-podcast.mp3
```

Flujo recomendado con NotebookLM:

1. En la app, abrir una clase.
2. Usar `Guion NotebookLM`.
3. Subir ese `.txt` como fuente en NotebookLM.
4. Generar audio en `Español (Latinoamérica)` con tono docente, calido y natural.
5. Descargar el audio.
6. Renombrarlo como `NN-podcast.mp3`.
7. Guardarlo en esta carpeta.
8. Reiniciar la app si el servidor no detecta el archivo.

Nota: NotebookLM puede sonar mas natural que Web Speech, pero no garantiza control exacto de voz femenina argentina.

Flujo alternativo con Coqui XTTS:

```bash
python3 scripts/generate_xtts_podcast.py \
  --input guiones/01-clase.txt \
  --speaker voces/voz-femenina-autorizada.wav \
  --output podcasts/01-podcast.mp3
```

XTTS necesita una muestra de voz autorizada. Para lograr un acento argentino natural, la muestra tiene que ser de una voz argentina o rioplatense.
