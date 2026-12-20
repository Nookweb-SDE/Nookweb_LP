/* Ajudantes da varredura (injetados pelo varredura-cases.sh). Cada chamada e curta para nao estourar o timeout do eval. */
window.__v = (() => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const g0 = () => document.querySelector('.cases-main-grid');
  const sec = () => document.querySelector('#cases') || (g0() && g0().closest('section'));
  const rows = () => [...g0().children[0].children].filter(e => getComputedStyle(e).cursor === 'pointer');
  const seta = lbl => sec().querySelector('button[aria-label="' + lbl + '"]');
  const stage = () => sec().querySelector('.case-preview-scroll');
  const contador = () => { const l = [...stage().parentElement.parentElement.querySelectorAll('span')].map(e => e.textContent.trim()).filter(t => /^\d\/\d$/.test(t)); return l.length ? l[l.length - 1] : ''; };
  const medir = async () => {
    await sleep(1300);
    const st = stage();
    st.querySelectorAll('img[loading="lazy"]').forEach(im => { im.loading = 'eager'; });
    for (let i = 0; i < 12; i++) {
      if (![...st.querySelectorAll('img')].filter(im => !im.complete).length) break;
      await sleep(150);
    }
    const imgs = [...st.querySelectorAll('img')];
    const quebradas = imgs.filter(im => (im.complete && im.naturalWidth === 0) || (/^https?:/.test(im.getAttribute('src') || '') && new URL(im.src).host !== location.host)).length;
    const ext = u => /^https?:/.test(u || '') && new URL(u).host !== location.host;
    const midia = [...st.querySelectorAll('video, source')].filter(m => ext(m.getAttribute('src')) || ext(m.getAttribute('poster'))).length;
    const OK = ['izai.dev', 'impulsotech.dev', 'monosphera-aegis.vercel.app', 'grupowr2servicos.com.br']; /* lista branca de origens em iframe */
    const iframes = [...st.querySelectorAll('iframe')].filter(f => { try { return !OK.includes(new URL(f.getAttribute('src') || '', location.href).hostname); } catch (e) { return true; } }).length;
    let ov = document.documentElement.scrollWidth > innerWidth ? 1 : 0;
    const r = st.getBoundingClientRect();
    if (r.right > innerWidth + 1 || r.left < -1) ov = 1;
    if (st.scrollWidth > st.clientWidth + 1) ov = 1; /* conteudo do preview cortado dentro do palco */
    const vazio = (r.height < 100 || st.scrollHeight < 100) ? 1 : 0;
    return { quebradas: quebradas + midia, iframes, ov, vazio, ctr: contador() };
  };
  return {
    prep: async () => { if (!sec()) return JSON.stringify({ erro: 'secao cases nao encontrada' }); /* canvases de fora da secao (hero etc.) saturam a CPU do navegador headless sem GPU e estouram o timeout do eval */
      document.querySelectorAll('canvas').forEach(c => { if (!sec().contains(c)) c.style.display = 'none'; });
      sec().scrollIntoView(); await sleep(1500); return JSON.stringify({ w: innerWidth, n: rows().length }); },
    /* Uma variante por chamada (v=0 escolhe a categoria; v>0 avanca pela seta) para nao estourar o timeout do eval. */
    cat: async (i, v) => {
      if (v === 0) { rows()[i].click(); await sleep(900); } else { seta('→').click(); }
      const cat = (rows()[i].textContent || '').slice(2, 22).replace(/[^A-Za-z0-9 ]/g, '').trim();
      const m = await medir();
      const mm = m.ctr.match(/(\d)\/(\d)/);
      return JSON.stringify(Object.assign({ cat: (i + 1) + '-' + cat, v: v + 1, tot: mm ? parseInt(mm[2], 10) : 1 }, m));
    },
    caso3: async () => {
      const iS = rows().findIndex(r => /SaaS/.test(r.textContent));
      const iE = rows().findIndex(r => /ERP/.test(r.textContent));
      rows()[iS].click(); await sleep(900);
      for (let k = 0; k < 12; k++) { const b = seta('→'); if (!b || b.disabled) break; b.click(); await sleep(350); }
      rows()[iE].click();
      const m = await medir();
      return JSON.stringify({ caso3: (m.ctr === '1/1' && !m.vazio) ? 0 : 1, ctr3: m.ctr, vazio3: m.vazio, caso1: document.documentElement.scrollWidth <= innerWidth ? 0 : 1 });
    },
  };
})();
'ok'
