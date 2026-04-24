#!/usr/bin/env python3
import argparse
import re
import shutil
import subprocess
import sys
import tempfile
import wave
from pathlib import Path


MODEL_NAME = "tts_models/multilingual/multi-dataset/xtts_v2"


def split_text(text, max_chars):
    paragraphs = [part.strip() for part in re.split(r"\n{2,}", text) if part.strip()]
    chunks = []
    current = ""
    for paragraph in paragraphs:
        sentences = re.split(r"(?<=[.!?])\s+", paragraph)
        for sentence in sentences:
            sentence = sentence.strip()
            if not sentence:
                continue
            candidate = f"{current} {sentence}".strip()
            if len(candidate) <= max_chars:
                current = candidate
                continue
            if current:
                chunks.append(current)
            if len(sentence) <= max_chars:
                current = sentence
            else:
                for start in range(0, len(sentence), max_chars):
                    chunks.append(sentence[start:start + max_chars].strip())
                current = ""
        if current:
            chunks.append(current)
            current = ""
    if current:
        chunks.append(current)
    return chunks


def combine_wavs(wav_paths, output_path):
    params = None
    frames = []
    for wav_path in wav_paths:
        with wave.open(str(wav_path), "rb") as source:
            if params is None:
                params = source.getparams()
            elif source.getparams()[:3] != params[:3]:
                raise RuntimeError("Los fragmentos WAV tienen formatos incompatibles")
            frames.append(source.readframes(source.getnframes()))
    if params is None:
        raise RuntimeError("No se generaron fragmentos de audio")
    with wave.open(str(output_path), "wb") as target:
        target.setparams(params)
        for frame_block in frames:
            target.writeframes(frame_block)


def convert_with_ffmpeg(input_path, output_path):
    if output_path.suffix.lower() == ".wav":
        shutil.copyfile(input_path, output_path)
        return
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        raise RuntimeError("ffmpeg no esta instalado; exporta WAV o instala ffmpeg para convertir a MP3")
    subprocess.run(
        [ffmpeg, "-y", "-i", str(input_path), "-codec:a", "libmp3lame", "-q:a", "3", str(output_path)],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def main():
    parser = argparse.ArgumentParser(description="Genera podcasts con Coqui XTTS v2.")
    parser.add_argument("--input", required=True, help="Archivo .txt con el guion")
    parser.add_argument("--speaker", required=True, help="Muestra WAV/MP3/M4A de una voz autorizada")
    parser.add_argument("--output", required=True, help="Salida .wav o .mp3, por ejemplo podcasts/01-podcast.mp3")
    parser.add_argument("--language", default="es", help="Codigo de idioma XTTS, por defecto es")
    parser.add_argument("--device", choices=["auto", "cpu", "cuda"], default="auto")
    parser.add_argument("--max-chars", type=int, default=850, help="Largo maximo por fragmento")
    args = parser.parse_args()

    input_path = Path(args.input)
    speaker_path = Path(args.speaker)
    output_path = Path(args.output)
    if not input_path.exists():
        raise SystemExit(f"No existe el guion: {input_path}")
    if not speaker_path.exists():
        raise SystemExit(f"No existe la muestra de voz: {speaker_path}")
    output_path.parent.mkdir(parents=True, exist_ok=True)

    try:
        import torch
        from TTS.api import TTS
    except ImportError as error:
        raise SystemExit(
            "Falta instalar Coqui. Ejecuta: python3 -m pip install coqui-tts torch torchaudio"
        ) from error

    device = "cuda" if args.device == "cuda" else "cpu"
    if args.device == "auto" and torch.cuda.is_available():
        device = "cuda"

    text = input_path.read_text(encoding="utf-8").strip()
    chunks = split_text(text, args.max_chars)
    if not chunks:
        raise SystemExit("El guion esta vacio")

    print(f"Cargando {MODEL_NAME} en {device}...")
    tts = TTS(MODEL_NAME).to(device)

    with tempfile.TemporaryDirectory(prefix="bajo-xtts-") as temp_dir:
        temp_dir_path = Path(temp_dir)
        wav_parts = []
        for index, chunk in enumerate(chunks, start=1):
            part_path = temp_dir_path / f"part-{index:03d}.wav"
            print(f"Generando fragmento {index}/{len(chunks)}...")
            tts.tts_to_file(
                text=chunk,
                speaker_wav=str(speaker_path),
                language=args.language,
                file_path=str(part_path),
            )
            wav_parts.append(part_path)
        combined_wav = temp_dir_path / "combined.wav"
        combine_wavs(wav_parts, combined_wav)
        convert_with_ffmpeg(combined_wav, output_path)

    print(f"Podcast generado: {output_path}")


if __name__ == "__main__":
    main()
