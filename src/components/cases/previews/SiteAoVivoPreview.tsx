import { useEffect, useRef, useState } from "react";
import type { SiteAoVivo } from "@/data/sitesAoVivo";

const VERDE = "#3ECF8E";
const ALTURA = 594;
const LARGURA_VIRTUAL = 1280;
const LIMITE_MS = 8000;
const BARRA = 32;

/** Site inteiro em iframe, com rolagem. Capa enquanto carrega, ou se o site bloquear o embed. */
export default function SiteAoVivoPreview({ slug, titulo, dominio, url, embutirApenasEm }: SiteAoVivo) {
  const [celular, setCelular] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches);
  const [tocou, setTocou] = useState(false);
  const [interativo, setInterativo] = useState(false);
  const [carregou, setCarregou] = useState(false);
  const [falhou, setFalhou] = useState(() => !!embutirApenasEm && typeof window !== "undefined" && !embutirApenasEm.includes(window.location.hostname));
  const [largura, setLargura] = useState(0);
  const quadro = useRef<HTMLDivElement>(null);
  const carregouRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const f = () => setCelular(mq.matches);
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);

  useEffect(() => {
    const el = quadro.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setLargura(el.clientWidth));
    ro.observe(el);
    setLargura(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const montar = !celular || tocou;

  useEffect(() => {
    if (!montar || falhou) return;
    carregouRef.current = false;
    const t = setTimeout(() => { if (!carregouRef.current) setFalhou(true); }, LIMITE_MS);
    return () => clearTimeout(t);
  }, [montar, falhou]);

  /* celular: o site usa o próprio layout de 390 px, sem reduzir; desktop: 1280 px virtuais reduzidos para caber */
  const larguraVirtual = celular ? Math.max(largura, 320) : LARGURA_VIRTUAL;
  const escala = celular ? 1 : largura > 0 ? largura / LARGURA_VIRTUAL : 0.5;
  const altInterna = (ALTURA - 12 - BARRA - 12) / escala;
  const mostraIframe = montar && !falhou;
  const capa = `/cases/sites/${slug}/capa.webp`;

  return (
    <div style={{ width: "100%", height: `${ALTURA}px`, overflow: "hidden", background: "#0a0a0a", display: "flex", flexDirection: "column", padding: "12px" }}>
      <div style={{ flex: 1, minHeight: 0, borderRadius: "10px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)", display: "flex", flexDirection: "column", background: "#111" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "7px 10px", height: `${BARRA}px`, boxSizing: "border-box", background: "#161616", borderBottom: "1px solid rgba(255,255,255,0.06)", flexShrink: 0 }}>
          {["#FF5F57", "#FEBC2E", "#28C840"].map(c => (
            <span key={c} style={{ width: "8px", height: "8px", borderRadius: "50%", background: c, opacity: 0.8 }} />
          ))}
          <span style={{ marginLeft: "10px", fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "rgba(255,255,255,0.45)" }}>{dominio}</span>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            style={{ marginLeft: "auto", fontFamily: "'Space Mono', monospace", fontSize: "10px", letterSpacing: "0.06em", color: VERDE, textDecoration: "none", border: "1px solid rgba(62,207,142,0.3)", borderRadius: "999px", padding: "2px 9px", whiteSpace: "nowrap" }}
          >
            ver ao vivo ↗
          </a>
        </div>
        <div ref={quadro} onMouseLeave={() => { if (!celular) setInterativo(false); }} style={{ position: "relative", flex: 1, minHeight: 0, overflow: "hidden", background: "#0a0a0a" }}>
          <img
            src={capa}
            width={1440}
            height={813}
            loading="lazy"
            decoding="async"
            alt={`${titulo}: capa do site`}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: celular ? "contain" : "cover", objectPosition: "top", opacity: mostraIframe && carregou ? 0 : 1, transition: "opacity .4s", pointerEvents: "none" }}
          />
          {mostraIframe && (
            <iframe
              src={url}
              title={`${titulo}: site completo`}
              loading="lazy"
              referrerPolicy="no-referrer"
              sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
              onLoad={() => { carregouRef.current = true; setCarregou(true); }}
              style={{ position: "absolute", top: 0, left: 0, width: `${larguraVirtual}px`, height: `${altInterna}px`, border: 0, background: "#fff", transform: `scale(${escala})`, transformOrigin: "top left", pointerEvents: celular || interativo ? "auto" : "none", opacity: carregou ? 1 : 0, transition: "opacity .4s" }}
            />
          )}
          {celular && !tocou && !falhou && (
            <button
              onClick={() => setTocou(true)}
              style={{ position: "absolute", left: "50%", bottom: "18px", transform: "translateX(-50%)", cursor: "pointer", padding: "10px 18px", borderRadius: "999px", border: `1px solid ${VERDE}`, background: "rgba(10,10,10,0.85)", color: VERDE, fontFamily: "'Space Mono', monospace", fontSize: "11px", letterSpacing: "0.08em", textTransform: "uppercase", whiteSpace: "nowrap" }}
            >
              Toque para navegar
            </button>
          )}
          {!celular && !interativo && mostraIframe && (
            <button
              type="button"
              aria-label="Clique para navegar no site"
              onClick={() => setInterativo(true)}
              style={{ position: "absolute", inset: 0, cursor: "pointer", background: "transparent", border: 0, padding: 0 }}
            >
              <span style={{ position: "absolute", left: "50%", bottom: "18px", transform: "translateX(-50%)", padding: "8px 16px", borderRadius: "999px", border: `1px solid ${VERDE}`, background: "rgba(10,10,10,0.85)", color: VERDE, fontFamily: "'Space Mono', monospace", fontSize: "11px", letterSpacing: "0.08em", textTransform: "uppercase", whiteSpace: "nowrap" }}>
                Clique para navegar
              </span>
            </button>
          )}
          {montar && !carregou && !falhou && (
            <span style={{ position: "absolute", left: "12px", bottom: "10px", fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "rgba(255,255,255,0.6)", background: "rgba(0,0,0,0.6)", padding: "3px 8px", borderRadius: "999px" }}>carregando site...</span>
          )}
          {falhou && (
            <span style={{ position: "absolute", left: "12px", bottom: "10px", fontFamily: "'Space Mono', monospace", fontSize: "10px", color: "rgba(255,255,255,0.7)", background: "rgba(0,0,0,0.6)", padding: "3px 8px", borderRadius: "999px" }}>prévia estática, use "ver ao vivo"</span>
          )}
        </div>
      </div>
    </div>
  );
}
