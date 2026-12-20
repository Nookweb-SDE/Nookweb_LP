import { useEffect, useRef, useState } from "react";

/** Galeria de telas reais de um projeto (prints em /public/cases/telas/<slug>/<n>.webp). */
export interface GaleriaTelasProps {
  slug: string;
  titulo: string;
  dominio: string;
  telas: string[];
  aparelho?: "pc" | "celular";
  /** Troca a galeria por um vídeo único (ex.: "nookpet": um iPhone com a tela rolando). */
  video?: "nookpet";
  /** Endereço do site no ar: mostra o link "ver ao vivo" na barra do navegador. */
  aoVivo?: string;
  /** Tela alta (página inteira): rola na vertical dentro do bloco, só depois de um clique. */
  rolagem?: boolean;
  /** Tela ativa controlada de fora (setas do case). Sem isto, a galeria cuida da propria tela. */
  telaAtual?: number;
  onTela?: (i: number) => void;
}

const VERDE = "#3ECF8E";
/* Altura do palco: em tela larga vem da CSS (--cases-area, ajustada à altura da janela); fora dela, 594 fixo */
const ALTURA = "var(--cases-area, 594px)";
const BARRA = 30;
const RAZAO_PADRAO = 1440 / 813;
const TROCA_MS = 4200;

export default function GaleriaTelasPreview({ slug, titulo, dominio, telas, aparelho = "pc", aoVivo, rolagem, telaAtual, onTela }: GaleriaTelasProps) {
  const [interno, setInterno] = useState(0);
  const controlado = telaAtual !== undefined && !!onTela;
  const atual = controlado ? Math.min(telaAtual, telas.length - 1) : interno;
  const setAtual = (v: number | ((a: number) => number)) => {
    const prox = typeof v === "function" ? v(atual) : v;
    if (controlado) onTela!(prox); else setInterno(prox);
  };
  const [pausado, setPausado] = useState(false);
  const [rolando, setRolando] = useState(false);
  /* proporção real de cada print: o quadro se ajusta a ela, sem rolagem interna nem tarja */
  const [razoes, setRazoes] = useState<Record<number, number>>({});
  const [amplo, setAmplo] = useState(() => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches);
  const [caixa, setCaixa] = useState({ w: 0, h: 0 });
  const area = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const f = () => setAmplo(mq.matches);
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const medir = () => setCaixa({ w: el.clientWidth, h: el.clientHeight });
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [aparelho]);
  const razao = razoes[atual] ?? RAZAO_PADRAO;
  const dispW = Math.max(caixa.w - 24, 0);
  const dispH = Math.max(caixa.h - 12 - BARRA - 2, 0);
  /* largura do print: cabe na caixa pela largura; em tela larga também pela altura */
  const imgW = caixa.w === 0 ? 0 : amplo && caixa.h > 0 ? Math.min(dispW, dispH * razao) : dispW;
  const imgH = imgW / razao;
  const src = (i: number) => `/cases/telas/${slug}/${i + 1}.webp`;

  useEffect(() => {
    if (pausado || telas.length < 2) return;
    const t = setTimeout(() => setAtual(a => (a + 1) % telas.length), TROCA_MS);
    return () => clearTimeout(t);
  }, [atual, pausado, telas.length]);

  return (
    <div
      style={{ width: "100%", height: aparelho === "celular" || amplo ? ALTURA : "auto", overflow: "hidden", background: "#0a0a0a", display: "flex", flexDirection: "column" }}
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
    >
      {/* Abas: uma por tela */}
      <div style={{ display: "flex", gap: "6px", padding: "10px 12px", overflowX: "auto", scrollbarWidth: "none", flexShrink: 0 }}>
        {telas.map((rotulo, i) => (
          <button
            key={rotulo}
            onClick={() => setAtual(i)}
            style={{
              flexShrink: 0, cursor: "pointer", padding: "5px 11px", borderRadius: "999px",
              fontFamily: "'Space Mono', monospace", fontSize: "10px", letterSpacing: "0.08em", textTransform: "uppercase",
              border: `1px solid ${i === atual ? VERDE : "rgba(255,255,255,0.12)"}`,
              background: i === atual ? "rgba(62,207,142,0.14)" : "transparent",
              color: i === atual ? VERDE : "rgba(255,255,255,0.55)",
              transition: "all .25s",
            }}
          >
            {rotulo}
          </button>
        ))}
      </div>

      {aparelho === "pc" ? (
        <div ref={area} style={{ flex: 1, minHeight: 0, display: "flex", alignItems: amplo ? "stretch" : "flex-start", justifyContent: "center", padding: "0 12px 12px" }}>
          <div style={{ width: !amplo && imgW ? `${imgW + 2}px` : "100%", ...(amplo ? { height: "100%" } : {}), borderRadius: "10px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)", display: "flex", flexDirection: "column", background: "#111", flexShrink: 0 }}>
            {/* Barra do navegador */}
            <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "0 10px", height: `${BARRA}px`, boxSizing: "border-box", background: "#161616", borderBottom: "1px solid rgba(255,255,255,0.06)", flexShrink: 0 }}>
              {["#FF5F57", "#FEBC2E", "#28C840"].map(c => (
                <span key={c} style={{ width: "8px", height: "8px", borderRadius: "50%", background: c, opacity: 0.8 }} />
              ))}
              {dominio && (
                <span style={{ marginLeft: "10px", fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "rgba(255,255,255,0.45)" }}>
                  {dominio}
                </span>
              )}
              {aoVivo && (
                <a
                  href={aoVivo}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ marginLeft: "auto", fontFamily: "'Space Mono', monospace", fontSize: "10px", letterSpacing: "0.06em", color: VERDE, textDecoration: "none", border: `1px solid rgba(62,207,142,0.3)`, borderRadius: "999px", padding: "2px 9px", whiteSpace: "nowrap" }}
                >
                  ver ao vivo ↗
                </a>
              )}
            </div>
            {rolagem && !amplo ? (
              /* celular e tablet: a página inteira fica pequena; mostra só o topo, sem rolagem interna nem trava do toque */
              <div style={{ position: "relative", width: "100%", height: "min(62vw, 360px)", overflow: "hidden", background: "#0a0a0a", flexShrink: 0 }}>
                <img src={src(atual)} width={1440} height={Math.round(1440 / razao)} loading="lazy" decoding="async" alt={`${titulo}: ${telas[atual]}`} style={{ width: "100%", height: "auto", display: "block" }} />
              </div>
            ) : rolagem ? (
              <div onMouseLeave={() => setRolando(false)} style={{ position: "relative", width: "100%", flex: 1, minHeight: 0, background: "#0a0a0a" }}>
                <div style={{ position: "absolute", inset: 0, overflowY: rolando ? "auto" : "hidden", overflowX: "hidden", overscrollBehavior: "contain", scrollbarWidth: "thin" }}>
                  <img
                    key={atual}
                    src={src(atual)}
                    width={1440}
                    height={Math.round(1440 / razao)}
                    loading="lazy"
                    decoding="async"
                    alt={`${titulo}: ${telas[atual]}`}
                    onLoad={e => {
                      const r = e.currentTarget.naturalWidth / e.currentTarget.naturalHeight;
                      if (r && Math.abs((razoes[atual] ?? 0) - r) > 0.0001) setRazoes(v => ({ ...v, [atual]: r }));
                    }}
                    style={{ width: "100%", height: "auto", display: "block" }}
                  />
                </div>
                {!rolando && (
                  <button
                    type="button"
                    aria-label="Clique para rolar a página"
                    onClick={() => setRolando(true)}
                    style={{ position: "absolute", inset: 0, cursor: "pointer", background: "transparent", border: 0, padding: 0 }}
                  >
                    <span style={{ position: "absolute", left: "50%", bottom: "18px", transform: "translateX(-50%)", padding: "8px 16px", borderRadius: "999px", border: `1px solid ${VERDE}`, background: "rgba(10,10,10,0.85)", color: VERDE, fontFamily: "'Space Mono', monospace", fontSize: "11px", letterSpacing: "0.08em", textTransform: "uppercase", whiteSpace: "nowrap" }}>
                      Clique para navegar
                    </span>
                  </button>
                )}
              </div>
            ) : (
            <div style={amplo ? { width: "100%", flex: 1, minHeight: 0, overflow: "hidden" } : { width: "100%", height: imgH ? `${imgH}px` : "auto", aspectRatio: imgH ? undefined : `${razao}`, overflow: "hidden" }}>
              <img
                key={atual}
                src={src(atual)}
                width={1440}
                height={Math.round(1440 / razao)}
                loading="lazy"
                decoding="async"
                alt={`${titulo}: ${telas[atual]}`}
                onLoad={e => {
                  const r = e.currentTarget.naturalWidth / e.currentTarget.naturalHeight;
                  if (r && Math.abs((razoes[atual] ?? 0) - r) > 0.001) setRazoes(v => ({ ...v, [atual]: r }));
                }}
                style={{ width: "100%", height: "100%", objectFit: "contain", display: "block", animation: "galeriaFade .45s ease" }}
              />
            </div>
            )}
          </div>
        </div>
      ) : (
        <div style={{ flex: 1, minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: "18px", padding: "0 12px 14px", overflow: "hidden" }}>
          {[-1, 0, 1].map(d => {
            const i = (atual + d + telas.length) % telas.length;
            const centro = d === 0;
            return (
              <button
                key={`${d}-${i}`}
                onClick={() => setAtual(i)}
                style={{
                  flexShrink: 0, height: centro ? "96%" : "78%", aspectRatio: "780 / 1688", padding: 0, cursor: "pointer",
                  borderRadius: "22px", overflow: "hidden", background: "#111",
                  border: `2px solid ${centro ? VERDE : "rgba(255,255,255,0.12)"}`,
                  opacity: centro ? 1 : 0.45, transition: "all .35s",
                  boxShadow: centro ? "0 20px 50px rgba(62,207,142,0.18)" : "none",
                }}
              >
                <img src={src(i)} width={780} height={1688} loading="lazy" decoding="async" alt={`${titulo}: ${telas[i]}`} style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} />
              </button>
            );
          })}
        </div>
      )}
      <style>{"@keyframes galeriaFade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}"}</style>
    </div>
  );
}
