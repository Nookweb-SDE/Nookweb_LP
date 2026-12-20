"""Prova de rolagem dos sites em iframe (Cases > Sites). Headless, sem tocar no navegador do dono.
Uso:
  npm run build && npx vite preview --port 5175 --strictPort --host 127.0.0.1 &
  ~/Projetos/LICITACAO_IZAI/.venv/bin/python -I scripts/qa/rolagem-iframe.py [url] [pasta_dos_prints]
"""
import os, sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5175/"
OUT = sys.argv[2] if len(sys.argv) > 2 else "/tmp"
SITES = [("izai", "izai.dev"), ("impulsotech", "impulsotech.dev")]
falhas = 0

def ok(c, m):
    global falhas
    print(("PASS  " if c else "FAIL  ") + m)
    if not c:
        falhas += 1

def abrir_sites(page):
    page.goto(URL, wait_until="domcontentloaded")
    page.evaluate("document.querySelectorAll('canvas').forEach(c => { if (!c.closest('#cases')) c.style.display = 'none'; })")
    page.locator("#cases").scroll_into_view_if_needed()
    page.wait_for_timeout(1500)
    page.locator(".cases-main-grid > div:first-child > *").filter(has_text="Sites").first.click()
    page.wait_for_timeout(900)

with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True, args=["--disable-gpu"])

    ctx = b.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    abrir_sites(page)
    for i, (slug, dom) in enumerate(SITES):
        if i > 0:
            page.locator('#cases button[aria-label="→"]').first.click()
            page.wait_for_timeout(900)
        ifr = page.locator(f'#cases iframe[src*="{dom}"]')
        ifr.wait_for(state="attached", timeout=10000)
        frame = ifr.element_handle().content_frame()
        carregou = True
        try:
            frame.wait_for_load_state("load", timeout=20000)
        except Exception:
            carregou = False
        ok(carregou, f"{slug}: iframe carregou")
        if not carregou:
            continue
        page.wait_for_timeout(1500)
        y0 = frame.evaluate("window.scrollY")
        box = ifr.bounding_box()
        horiz = page.evaluate("document.documentElement.scrollWidth > innerWidth")
        page.mouse.move(box["x"] + box["width"] / 2, box["y"] + min(box["height"] / 2, 200))
        for _ in range(5):
            page.mouse.wheel(0, 400)
            page.wait_for_timeout(150)
        page.wait_for_timeout(600)
        y1 = frame.evaluate("window.scrollY")
        print(f"      {slug}: scrollY antes={y0} depois={y1}; barra horizontal na pagina={horiz}")
        ok(y1 > y0, f"{slug}: roda do mouse rola dentro do iframe")
        ok(not horiz, f"{slug}: sem barra horizontal")
        page.screenshot(path=os.path.join(OUT, f"rolagem-{slug}-1440.png"))
    ctx.close()

    ctx = b.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
    page = ctx.new_page()
    abrir_sites(page)
    botao = page.get_by_role("button", name="Toque para navegar")
    botao.wait_for(timeout=8000)
    ok(page.locator('#cases img[src*="/cases/sites/izai/capa.webp"]').count() == 1, "celular: capa visivel")
    ok(botao.is_visible(), 'celular: botao "Toque para navegar" visivel')
    ok(page.locator("#cases iframe").count() == 0, "celular: nenhum iframe antes do toque")
    page.screenshot(path=os.path.join(OUT, "rolagem-celular-antes-390.png"))
    botao.tap()
    page.wait_for_timeout(1500)
    ok(page.locator('#cases iframe[src*="izai.dev"]').count() == 1, "celular: tocar monta o iframe")
    page.screenshot(path=os.path.join(OUT, "rolagem-celular-depois-390.png"))
    ctx.close()
    b.close()

print(f"RESULTADO: FAIL ({falhas})" if falhas else "RESULTADO: PASS")
sys.exit(1 if falhas else 0)
