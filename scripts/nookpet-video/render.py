"""Renderiza o iPhone do Nookpet rolando e gera WebM (alpha), MP4 e poster.
Uso: ~/Projetos/LICITACAO_IZAI/.venv/bin/python -I scripts/nookpet-video/render.py [--bg 0a0a0a]
Playwright (Chrome, headless) tira um quadro por instante com omit_background; o ffmpeg codifica."""
import argparse, subprocess, shutil, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image

R = Path(__file__).resolve().parent
OUT = R.parent.parent / "public/cases/video"
FPS = 30
# nome: (altura do aparelho em px, crf webm, crf mp4)
ALVOS = {"desktop": (1000, 40, 30), "celular": (640, 38, 30)}
ap = argparse.ArgumentParser()
ap.add_argument("--bg", default="0a0a0a")
ap.add_argument("--crf-desktop", type=int); ap.add_argument("--crf-celular", type=int)
ap.add_argument("--so", choices=list(ALVOS))
a = ap.parse_args()
OUT.mkdir(parents=True, exist_ok=True)

def quadros(nome, alt, tmp):
    s = alt / 864
    w, h = round(430 * s) // 2 * 2, round(884 * s) // 2 * 2
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome", headless=True)
        pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
        pg.goto((R / "pagina.html").as_uri())
        pg.evaluate(f"escala({h / 884})"); pg.evaluate("pronto()")
        T = pg.evaluate("T"); n = round(T * FPS)
        for i in range(n):
            pg.evaluate(f"quadro({i / FPS})")
            pg.screenshot(path=str(tmp / f"f{i:04d}.png"), omit_background=True)
        b.close()
    return w, h, n

def sh(*c): subprocess.run(c, check=True, capture_output=True)

for nome, (alt, cw, cm) in ALVOS.items():
    if a.so and a.so != nome: continue
    cw = getattr(a, f"crf_{nome}") or cw
    tmp = Path(tempfile.mkdtemp(prefix=f"nookpet-{nome}-"))
    try:
        w, h, n = quadros(nome, alt, tmp)
        ent = ["-framerate", str(FPS), "-i", str(tmp / "f%04d.png")]
        sh("ffmpeg", "-y", *ent, "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", str(cw),
           "-auto-alt-ref", "0", "-row-mt", "1", "-an", str(OUT / f"nookpet-{nome}.webm"))
        sh("ffmpeg", "-y", *ent, "-f", "lavfi", "-i", f"color=c=0x{a.bg}:s={w}x{h}:r={FPS}",
           "-filter_complex", "[1][0]overlay=shortest=1,format=yuv420p", "-c:v", "libx264", "-crf", str(cm),
           "-preset", "veryslow", "-movflags", "+faststart", "-an", str(OUT / f"nookpet-{nome}.mp4"))
        if nome == "desktop":
            im = Image.open(tmp / "f0000.png").convert("RGBA")
            im = im.resize((round(im.width * .6), round(im.height * .6)), Image.LANCZOS)
            im.save(OUT / "nookpet-poster.webp", quality=80, method=6)
        shutil.copy(tmp / "f0000.png", R / f"quadro0-{nome}.png") if False else None
        print(nome, w, h, n, "quadros")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
