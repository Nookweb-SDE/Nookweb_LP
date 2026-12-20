import { useEffect, useRef, useState } from "react";

/* Um iPhone com a tela do Nookpet rolando, em vídeo leve (gerado por scripts/nookpet-video).
   WebM com transparência primeiro; MP4 de reserva (Safari/iPhone) com o fundo igual ao do palco. */
export const FUNDO_PALCO = "#0a0a0a";
const POSTER = "/cases/video/nookpet-poster.webp";
const ALTURA = "var(--cases-area, 594px)";

const media = (q: string) => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(q).matches;

/* Safari toca WebM sem o canal alpha (viraria um retângulo atrás do celular): lá vai o MP4 com o fundo do palco. */
export function usaWebm(): boolean {
  if (typeof document === "undefined" || typeof navigator === "undefined") return true;
  const ua = navigator.userAgent || "";
  if (/Safari/.test(ua) && !/Chrome|Chromium|Android/.test(ua)) return false;
  return !!document.createElement("video").canPlayType('video/webm; codecs="vp09.00.10.08"');
}

export default function NookpetVideo({ titulo = "Nookpet" }: { titulo?: string }) {
  const [reduzido] = useState(() => media("(prefers-reduced-motion: reduce)"));
  const [grande, setGrande] = useState(() => media("(min-width: 768px)"));
  const [webm] = useState(usaWebm);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(min-width: 768px)");
    const f = () => setGrande(mq.matches);
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);

  /* toca só enquanto visível; ao sair, pausa e solta o que baixou */
  useEffect(() => {
    const v = ref.current;
    if (!v || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => { /* autoplay barrado: o poster fica à vista */ });
      else v.pause();
    }, { threshold: 0.25 });
    io.observe(v);
    return () => { io.disconnect(); v.pause(); v.removeAttribute("src"); v.load(); };
  }, [grande]);

  const caixa = { width: "100%", height: ALTURA, background: FUNDO_PALCO, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" } as const;
  const alt = `${titulo}: o aplicativo rolando no celular`;
  const midia = { height: "100%", maxWidth: "100%", width: "auto", objectFit: "contain", display: "block" } as const;

  if (reduzido) {
    return <div style={caixa}><img src={POSTER} alt={alt} style={midia} /></div>;
  }
  const par = grande ? "desktop" : "celular";
  return (
    <div style={caixa}>
      <video
        key={`${par}-${webm}`}
        ref={ref}
        muted
        loop
        playsInline
        preload="none"
        poster={POSTER}
        aria-label={alt}
        style={{ ...midia, background: "transparent" }}
      >
        {webm && <source src={`/cases/video/nookpet-${par}.webm`} type="video/webm" />}
        <source src={`/cases/video/nookpet-${par}.mp4`} type="video/mp4" />
      </video>
    </div>
  );
}
