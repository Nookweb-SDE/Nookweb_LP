"""Codifica os quadros do iPhone 3D (blender_iphone.py) em WebM (alpha), MP4 e poster.
Uso: python3 -I scripts/nookpet-video/render.py --quadros-desktop PASTA --quadros-celular PASTA [--bg 0a0a0a]
Os quadros vem de: blender -b -P scripts/nookpet-video/blender_iphone.py -- desktop|celular PASTA
O CRF sobe sozinho ate o arquivo caber no limite de peso."""
import argparse, subprocess
from pathlib import Path
from PIL import Image

R = Path(__file__).resolve().parent
OUT = R.parent.parent / "public/cases/video"
FPS = 30
LIMITE = {"desktop": 900_000, "celular": 400_000}   # bytes
POSTER_MAX = 60_000
ap = argparse.ArgumentParser()
ap.add_argument("--bg", default="0a0a0a")
ap.add_argument("--quadros-desktop"); ap.add_argument("--quadros-celular")
a = ap.parse_args()
OUT.mkdir(parents=True, exist_ok=True)

def sh(*c): subprocess.run(c, check=True, capture_output=True)

def codifica(nome, pasta):
    pasta = Path(pasta)
    f0 = Image.open(pasta / "f0000.png"); w, h = f0.size
    ent = ["-framerate", str(FPS), "-i", str(pasta / "f%04d.png")]
    alvo = OUT / f"nookpet-{nome}.webm"
    for crf in range(30, 56, 2):
        sh("ffmpeg", "-y", *ent, "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", str(crf),
           "-auto-alt-ref", "0", "-row-mt", "1", "-an", str(alvo))
        if alvo.stat().st_size <= LIMITE[nome]: break
    print(nome, "webm crf", crf, alvo.stat().st_size)
    alvo = OUT / f"nookpet-{nome}.mp4"
    for crf in range(24, 46, 2):
        sh("ffmpeg", "-y", *ent, "-f", "lavfi", "-i", f"color=c=0x{a.bg}:s={w}x{h}:r={FPS}",
           "-filter_complex", "[1][0]overlay=shortest=1,format=yuv420p", "-c:v", "libx264", "-crf", str(crf),
           "-preset", "veryslow", "-movflags", "+faststart", "-an", str(alvo))
        if alvo.stat().st_size <= LIMITE[nome]: break
    print(nome, "mp4 crf", crf, alvo.stat().st_size)
    if nome == "desktop":   # poster = quadro 0 na resolucao do video, com alpha
        for q in range(90, 20, -5):
            f0.convert("RGBA").save(OUT / "nookpet-poster.webp", quality=q, method=6)
            if (OUT / "nookpet-poster.webp").stat().st_size <= POSTER_MAX: break
        print("poster", w, h, "q", q, (OUT / "nookpet-poster.webp").stat().st_size)

if a.quadros_desktop: codifica("desktop", a.quadros_desktop)
if a.quadros_celular: codifica("celular", a.quadros_celular)
