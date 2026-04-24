# Scripts

## Coqui XTTS

`generate_xtts_podcast.py` genera un audio de podcast a partir de un guion `.txt` y una muestra de voz autorizada.

Requisitos:

```bash
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install --upgrade pip
python3 -m pip install torch torchaudio coqui-tts
```

Uso:

```bash
python3 scripts/generate_xtts_podcast.py \
  --input guiones/01-clase.txt \
  --speaker voces/voz-femenina-autorizada.wav \
  --output podcasts/01-podcast.mp3
```

Notas:

- Usar solo voces propias o con permiso explicito.
- XTTS usa `language=es`; el acento depende mucho de la muestra de voz.
- En CPU puede tardar bastante. Con GPU CUDA es mucho mas rapido.
- La primera ejecucion descarga el modelo XTTS v2.
