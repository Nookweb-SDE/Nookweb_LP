import { useEffect, useState } from "react";

/** Galeria de telas reais de um projeto (prints em /public/cases/telas/<slug>/<n>.webp). */
export interface GaleriaTelasProps {
  slug: string;
  titulo: string;
  dominio: string;
  telas: string[];
  aparelho?: "pc" | "celular";
  /** Endereço do site no ar: mostra o link "ver ao vivo" na barra do navegador. */
  aoVivo?: string;
  /** Tela ativa controlada de fora (setas do case). Sem isto, a galeria cuida da propria tela. */
  telaAtual?: number;
  onTela?: (i: number) => void;
}

const VERDE = "#3ECF8E";
const ALTURA = 594;
const TROCA_MS = 4200;

export default function GaleriaTelasPreview({ slug, titulo, dominio, telas, aparelho = "pc", aoVivo, telaAtual, onTela }: GaleriaTelasProps) {
  const [interno, setInterno] = useState(0);
  const controlado = telaAtual !== undefined && !!onTela;
  const atual = controlado ? Math.min(telaAtual, telas.length - 1) : interno;
  const setAtual = (v: number | ((a: number) => number)) => {
    const prox = typeof v === "function" ? v(atual) : v;
    if (controlado) onTela!(prox); else setInterno(prox);
  };
  const [pausado, setPausado] = useState(false);
  const src = (i: number) => `/cases/telas/${slug}/${i + 1}.webp`;

  useEffect(() => {
    if (pausado) return;
    const t = setTimeout(() => setAtual(a => (a + 1) % telas.length), TROCA_MS);
    return () => clearTimeout(t);
  }, [atual, pausado, telas.length]);

  return (
    <div
      style={{ width: "100%", height: `${ALTURA}px`, overflow: "hidden", background: "#0a0a0a", display: "flex", flexDirection: "column" }}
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
        <div style={{ flex: 1, minHeight: 0, margin: "0 12px 12px", borderRadius: "10px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)", display: "flex", flexDirection: "column", background: "#111" }}>
          {/* Barra do navegador */}
          <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "7px 10px", background: "#161616", borderBottom: "1px solid rgba(255,255,255,0.06)", flexShrink: 0 }}>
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
          <div style={{ flex: 1, minHeight: 0, overflowY: "auto", scrollbarWidth: "thin" }}>
            <img key={atual} src={src(atual)} width={1440} height={813} loading="lazy" decoding="async" alt={`${titulo}: ${telas[atual]}`} style={{ width: "100%", display: "block", animation: "galeriaFade .45s ease" }} />
          </div>
        </div>
      ) : (
        <div style={{ flex: 1, minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: "18px", padding: "0 12px 14px" }}>
          {[-1, 0, 1].map(d => {
            const i = (atual + d + telas.length) % telas.length;
            const centro = d === 0;
            return (
              <button
                key={`${d}-${i}`}
                onClick={() => setAtual(i)}
                style={{
                  height: centro ? "96%" : "78%", aspectRatio: "780 / 1688", padding: 0, cursor: "pointer",
                  borderRadius: "22px", overflow: "hidden", background: "#111",
                  border: `2px solid ${centro ? VERDE : "rgba(255,255,255,0.12)"}`,
                  opacity: centro ? 1 : 0.45, transition: "all .35s",
                  boxShadow: centro ? "0 20px 50px rgba(62,207,142,0.18)" : "none",
                }}
              >
                <img src={src(i)} width={780} height={1688} loading="lazy" decoding="async" alt={`${titulo}: ${telas[i]}`} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              </button>
            );
          })}
        </div>
      )}
      <style>{"@keyframes galeriaFade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}"}</style>
    </div>
  );
}
