"""Emenda as 5 telas do Nookpet numa pagina continua, sem cabecalho repetido e sem trecho duplicado.
Rodar: ~/Projetos/LICITACAO_IZAI/.venv/bin/python -I scripts/nookpet-video/emendar.py
Medido (sobreposicao por diferenca media de linhas): tela 2 = tela 1 + 934 px; tela 4 = tela 3 + 1424 px;
a tela 5 cai entre a 3 e a 4 (3 + 324 px) e so repete as duas: descartada.
Entre a 2 e a 3 nao ha sobreposicao: o titulo "Servicos populares" aparece cortado e o topo do 1o cartao falta.
O titulo e redesenhado com a mesma fonte e o 1o cartao comeca na foto."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
R = Path(__file__).resolve().parent
T = R.parent.parent / "public/cases/telas/nookpet"
t = [Image.open(T / f"{i}.webp").convert("RGB") for i in range(1, 6)]
BG = (245, 247, 251); HEAD = 130
W = 780
# cabecalho fixo (da tela 1)
t[0].crop((0, 0, W, HEAD)).save(R / "cabecalho-nookpet.png")
tela = lambda n, a, b: t[n - 1].crop((0, a, W, b))
partes = []
partes.append(tela(1, HEAD, 1688))            # 1558 px
partes.append(tela(2, 754, 1668))             # parte nova da 2 (ate antes de "populares")
alturaA = sum(p.height for p in partes)
FOTO3, FIM3 = 310, 1688                       # 3: a partir da foto do 1o cartao
espaco = 1783 - 1668                          # titulo 2a linha + respiro
partes.append(Image.new("RGB", (W, espaco), BG))
partes.append(tela(3, FOTO3, FIM3))
partes.append(tela(4, 1688 - 1424, 1640))     # parte nova da 4
H = sum(p.height for p in partes)
pg = Image.new("RGB", (W, H), BG)
y = 0
ys = []
for p in partes:
    pg.paste(p, (0, y)); ys.append(y); y += p.height
f = ImageFont.truetype(str(R / "manrope-700.woff"), 56)
bb = f.getbbox("Serviços")
y2 = ys[1] + (1601 - 754) - bb[1] + 72  # linha 2 do titulo
ImageDraw.Draw(pg).text((51 - bb[0], y2), "populares", font=f, fill=(4, 10, 24))
pg.save(R / "pagina-nookpet.webp", quality=88)
print("pagina", pg.size)
