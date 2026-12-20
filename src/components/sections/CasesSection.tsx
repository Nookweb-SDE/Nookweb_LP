import { useState, useEffect, useRef, useCallback, lazy, Suspense } from "react";
import { LiquidMetalButton } from "@/components/ui/LiquidMetalButton";
import { LiquidMetalIconButton } from "@/components/ui/LiquidMetalIconButton";
import { useI18n } from "@/lib/i18n";
const CasePreviewRenderer = lazy(
  () => import("@/components/cases/CasePreviewRenderer")
    .then(m => ({ default: m.CasePreviewRenderer }))
);
import { CASE_PREVIEWS } from "@/data/casePreviews";
import { CASES } from "@/data/casesMenu";
import { GALERIAS } from "@/data/galerias";
import { SITES_AO_VIVO } from "@/data/sitesAoVivo";
import { proximaPosicao, contador } from "@/data/navegacaoCases";

/* Galerias e sites em iframe têm quadro próprio: não passam pelo ajuste de escala */
const quadroFixo = (id: string) => !!(GALERIAS[id] || SITES_AO_VIVO[id]);

/* ═══════════════════════════════════════════════
   CONCEITO: "INTELLIGENCE DOSSIER"
   Seção escura (pattern interruption) — contraste
   máximo com as seções claras ao redor.
   
   UX / PNL aplicado:
   ▸ Efeito Zeigarnik → teaser visível, detalhe via hover
   ▸ Ancoragem numérica → números grandes guiam o olho
   ▸ Prova social → resultado sempre à vista
   ▸ Interrupção de padrão → dark block chama atenção
   ▸ Micro-commitment → hover ativa curiosidade
   ▸ Split-screen → F-pattern de leitura natural
═══════════════════════════════════════════════ */

const P = {
  bg:       "#000000",
  bgSoft:   "#0a0a0a",
  surface:  "#141414",
  border:   "rgba(255,255,255,0.06)",
  orange:   "#3ECF8E",
  orangeAlt:"#00C573",
  silver:   "#c0c0c0",
  silverDim:"rgba(192,192,192,0.35)",
  heavy:    "#1C1A16",
  cream:    "#F5F0E8",
  warm:     "#F9F9F4",
  neutral:  "rgba(255,255,255,0.45)",
  white:    "#FFFFFF",
  metalHL:  "rgba(255,255,255,0.07)",
};

/* ─── CASE DATA ────────────────────────────────
   Alinhado às 8 categorias do Hero Carousel
   (HERO_CAROUSEL_ITEMS em src/data/heroCarousel.ts)
──────────────────────────────────────────────── */
/* ─── IS MOBILE HOOK ─────────────────────────── */
function useIsMobile() {
  const [mobile, setMobile] = useState(
    typeof window !== 'undefined' && window.innerWidth < 768
  )
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const handler = (e: MediaQueryListEvent) => setMobile(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])
  return mobile
}

/* ─── ANIMATED RESULT NUMBER ─────────────────── */
function AnimResult({ value, label, active }: { value: string; label: string; active: boolean }) {
  const isMobile = useIsMobile()
  const [displayed, setDisplayed] = useState("")

  useEffect(() => {
    if (!active) return
    if (isMobile) { setDisplayed(value); return }
    let i = 0
    const chars = "0123456789+−×%kwk".split("")
    const target = value
    const inter = setInterval(() => {
      i++
      if (i > 12) { setDisplayed(target); clearInterval(inter); return }
      setDisplayed(
        target.split("").map((c, idx) =>
          idx < Math.floor((i/12)*target.length)
            ? c
            : chars[Math.floor(Math.random()*chars.length)]
        ).join("")
      )
    }, 45)
    return () => clearInterval(inter)
  }, [value, active, isMobile])

  return (
    <div style={{ textAlign:"center" }}>
      <div style={{
        fontFamily:"'Instrument Serif',serif",
        fontSize:"clamp(30px,3vw,40px)", minHeight:"1em",
        fontWeight:"400",
        lineHeight:"1",
        color: active ? P.orange : "rgba(255,255,255,0.12)",
        textShadow: active ? `0 0 40px ${P.orange}55` : "none",
        fontStyle:"italic",
        letterSpacing:"-1px",
        transition:"color .6s ease, text-shadow .6s ease",
        fontVariantNumeric:"tabular-nums",
      }}>{active ? displayed : ""}</div>
      <div style={{
        fontFamily:"'Space Mono',monospace",
        fontSize:"9px",
        color: active ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.12)",
        letterSpacing:"3px", textTransform:"uppercase",
        marginTop:"4px",
        transition:"color .5s ease",
      }}>{label}</div>
    </div>
  )
}

/* ─── SCAN LINE COMPONENT ─────────────────────── */
function ScanLine({ active }: { active: boolean }) {
  return active ? (
    <div style={{
      position:"absolute", left:0, right:0, height:"1px",
      background:`linear-gradient(90deg,transparent,${P.orange}88,transparent)`,
      animation:"scanDown 3s ease-in-out infinite",
      pointerEvents:"none", zIndex:3,
    }}/>
  ) : null;
}

/* ─── ENCAIXE DO PREVIEW ─────────────────────────
   Os previews foram desenhados para tela larga (cerca de 720px). Em palco mais
   estreito (celular, tablet) renderiza nessa largura e reduz com zoom, em vez
   de cortar o conteúdo. A galeria de telas já é fluida e fica de fora. */
const LARGURA_PROJETO = 720

function FitPreview({ scrollerRef, fit, children }: {
  scrollerRef: React.RefObject<HTMLDivElement>; fit: boolean; children: React.ReactNode;
}) {
  const [zoom, setZoom] = useState(1)
  const [altura, setAltura] = useState(0)
  const internoRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const sc = scrollerRef.current
    if (!fit || !sc) { setZoom(1); return }
    /* offsetWidth (sem depender da barra de rolagem) evita o laço zoom → barra some → zoom */
    const medir = () => setZoom(Math.min(1, Math.round(((sc.offsetWidth - 12) / LARGURA_PROJETO) * 100) / 100))
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(sc)
    return () => ro.disconnect()
  }, [fit, scrollerRef])
  /* transform nao muda o espaco ocupado: a altura do conteudo reduzido e reservada aqui.
     So o conteudo interno e observado (a altura dele nao depende da reservada), sem laco. */
  const reduzido = zoom < 1
  useEffect(() => {
    const el = internoRef.current
    if (!reduzido || !el) return
    const medirAltura = () => setAltura(el.offsetHeight)
    medirAltura()
    const ro = new ResizeObserver(medirAltura)
    ro.observe(el)
    return () => ro.disconnect()
  }, [reduzido])
  if (!reduzido) return <div>{children}</div>
  return (
    <div style={{ height: altura ? altura * zoom : undefined, overflow: "hidden" }}>
      <div ref={internoRef} style={{ width: `${100 / zoom}%`, transform: `scale(${zoom})`, transformOrigin: "top left" }}>
        {children}
      </div>
    </div>
  )
}

/* ─── MAIN COMPONENT ─────────────────────────── */
export function CasesSection() {
  const { t } = useI18n()
  const isMobile = useIsMobile()
  const [active,  setActive]  = useState(0);
  const [entered, setEntered] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [caseVariant, setCaseVariant] = useState(0);
  const [caseTela, setCaseTela] = useState(0);
  const [previewFading, setPreviewFading] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const previewScrollRef = useRef<HTMLDivElement>(null);
  const c = CASES[active];
  const variantCount = CASE_PREVIEWS[c.visual]?.length ?? 2;
  const telasPorVariante = Array.from({ length: variantCount }, (_, i) => {
    const id = CASE_PREVIEWS[c.visual]?.[i]?.id ?? "";
    return GALERIAS[id] && !SITES_AO_VIVO[id] ? GALERIAS[id].telas.length : 0;
  });
  const nav = { variante: caseVariant, tela: caseTela, telasPorVariante };
  const posVoltar = proximaPosicao(nav, "voltar");
  const posAvancar = proximaPosicao(nav, "avancar");
  const { atual: contAtual, total: contTotal } = contador(nav);
  const resolvedDesc = c.desc;
  const resolvedTags = c.tags;

  useEffect(() => {
    if (caseVariant >= variantCount) setCaseVariant(0);
  }, [variantCount, caseVariant]);

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,700&family=Instrument+Serif:ital@0;1&family=Space+Mono:wght@400;700&display=swap";
    document.head.appendChild(link);

    const s = document.createElement("style");
    s.textContent = `
      @keyframes panelIn  { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
      @keyframes rowIn    { from{opacity:0;transform:translateX(-16px)} to{opacity:1;transform:translateX(0)} }
      @keyframes shimmer  { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
      @keyframes scanDown { 0%{top:0;opacity:0} 10%{opacity:1} 90%{opacity:.5} 100%{top:100%;opacity:0} }
      @keyframes pulse    { 0%,100%{opacity:.7;transform:scale(1)} 50%{opacity:1;transform:scale(1.12)} }
      @keyframes floatY   { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
      @keyframes fadeSlideIn { from{opacity:0;transform:translateX(20px)} to{opacity:1;transform:translateX(0)} }
      @keyframes orb      { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(-15px,-20px) scale(1.05)} }

      /* Palco dos prints e sites: usa a altura da janela (menos o menu, a faixa de texto do card e a margem), sem rolagem interna */
      @media (min-width: 1024px) {
        :root { --cases-area: clamp(440px, calc(var(--vh) - 322px), 860px); }
        .case-preview-scroll.case-preview-galeria { height: var(--cases-area) !important; overflow: hidden !important; }
      }
      @media (min-width: 1024px) {
        .cases-main-grid { align-items: stretch !important; }
        .cases-menu { display: flex; flex-direction: column; }
        .cases-menu-item { flex: 1; margin-bottom: 0 !important; padding-top: 10px !important; padding-bottom: 10px !important; }
        .cases-menu-item + .cases-menu-item { margin-top: 4px; }
      }
      @media (max-width: 1023px) { .case-preview-scroll { height: auto !important; min-height: 240px; max-height: 420px; } .case-preview-scroll.case-preview-galeria { max-height: none; overflow-y: visible; } }
      .case-preview-scroll::-webkit-scrollbar { width: 8px; }
      .case-preview-scroll::-webkit-scrollbar-track { background: rgba(255,255,255,0.04); border-radius: 4px; }
      .case-preview-scroll::-webkit-scrollbar-thumb { background: rgba(62,207,142,0.4); border-radius: 4px; }
      .case-preview-scroll::-webkit-scrollbar-thumb:hover { background: rgba(62,207,142,0.6); }
    `;
    document.head.appendChild(s);

    setTimeout(() => setEntered(true), 150);
    return () => { document.head.removeChild(s); };
  }, []);

  const stageRef = useRef<HTMLDivElement>(null);
  const rolarTimer = useRef<number>();
  useEffect(() => () => window.clearTimeout(rolarTimer.current), []);
  const changeCase = useCallback((idx: number) => {
    if (idx === active || transitioning) return;
    /* Abaixo de 768px o grid empilha (globals.css .cases-main-grid): o menu fica acima do preview e leva o visitante até ele */
    if (window.matchMedia("(max-width: 767px)").matches) {
      window.clearTimeout(rolarTimer.current);
      rolarTimer.current = window.setTimeout(() => stageRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 200);
    }
    setCaseVariant(0);
    setCaseTela(0);
    setTransitioning(true);
    setTimeout(() => {
      setActive(idx);
      setTimeout(() => setTransitioning(false), 400);
    }, 160);
  }, [active, transitioning]);

  const irPara = useCallback((pos: { variante: number; tela: number } | null) => {
    if (!pos) return;
    if (pos.variante === caseVariant) { setCaseTela(pos.tela); return; }
    if (pos.variante < 0 || pos.variante >= variantCount) return;
    setPreviewFading(true);
    setTimeout(() => {
      setCaseVariant(pos.variante);
      setCaseTela(pos.tela);
      if (previewScrollRef.current) previewScrollRef.current.scrollTop = 0;
      setTimeout(() => setPreviewFading(false), 50);
    }, 150);
  }, [caseVariant, variantCount]);

  return (
    <section
      id="cases"
      ref={sectionRef}
      data-dark-section
      className="bg-hero-dark"
      style={{
        position:"relative",
        overflow:"hidden",
        fontFamily:"'DM Sans',sans-serif",
        minHeight:"var(--vh)",
        display:"flex",
        flexDirection:"column",
        justifyContent:"center",
      }}
    >
      {/* ── TOP BORDER ── */}
      <div style={{ position:"absolute", top:0, left:0, right:0, height:"1px", background:`linear-gradient(90deg,transparent,${P.orange}33,${P.orange}66,${P.orange}33,transparent)` }}/>
      <div style={{ position:"absolute", bottom:0, left:0, right:0, height:"1px", background:`linear-gradient(90deg,transparent,rgba(255,255,255,0.07),transparent)` }}/>

      <div className="cases-section-inner">

        {/* ══ HEADER ══ */}
        <div style={{
          display:"grid", gridTemplateColumns:"1fr auto",
          alignItems:"end", marginBottom: isMobile ? "32px" : "36px",
          gap:"32px",
          opacity:entered?1:0, animation:entered?"panelIn .7s ease both":"none",
        }}>
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:"14px", marginBottom:"16px" }}>
              <div style={{ width:"1px", height:"28px", background:`linear-gradient(180deg,${P.orange},transparent)` }}/>
              <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"10px", color:P.orange, letterSpacing:"5px", textTransform:"uppercase" }}>CASES</span>
              <div style={{ flex:1, height:"1px", background:`linear-gradient(90deg,rgba(62,207,142,0.2),transparent)`, maxWidth:"80px" }}/>
            </div>

            <h2 style={{
              fontFamily:"'Instrument Serif',serif",
              fontSize:"clamp(38px,4.5vw,64px)",
              fontWeight:"400",
              lineHeight:"1.04",
              letterSpacing:"-1.5px",
              color:P.warm,
              margin:0,
            }}>
              Projetos que{" "}
              <em style={{
                fontStyle:"italic",
                background:`linear-gradient(90deg,${P.orange},${P.orangeAlt},#e8e8e8,${P.orange})`,
                backgroundSize:"200% auto",
                WebkitBackgroundClip:"text",
                WebkitTextFillColor:"transparent",
                animation:"shimmer 4s linear infinite",
              }}>transformam</em>
              <br/>negócios reais.
            </h2>
          </div>

          <div style={{ textAlign:"right", paddingBottom:"6px" }}>
            <div style={{ fontFamily:"'Instrument Serif',serif", fontSize:"56px", fontWeight:"400", fontStyle:"italic", color:"rgba(255,255,255,0.06)", lineHeight:1, letterSpacing:"-2px" }}>
              {String(active+1).padStart(2,"0")}
              <span style={{ fontSize:"20px", letterSpacing:"-1px" }}>/0{CASES.length}</span>
            </div>
          </div>
        </div>

        {/* ══ MAIN: LEFT LIST + RIGHT STAGE ══ */}
        <div className="cases-main-grid">

          {/* ─── LEFT: NUMBERED LIST ─── */}
          <div className="cases-menu" style={{ position:"relative" }}>
            <div style={{ position:"absolute", left:"32px", top:"16px", bottom:"16px", width:"1px", background:"rgba(255,255,255,0.05)" }}/>
            <div style={{
              position:"absolute", left:"32px", top:"16px", width:"1px",
              background:`linear-gradient(180deg,${P.orange},${P.orangeAlt})`,
              height:`${((active+0.5)/CASES.length)*100}%`,
              transition:"height .6s cubic-bezier(.23,1,.32,1)",
            }}/>

            {CASES.map((item, i) => {
              const isActive = i === active;
              const delay = i * 80;
              return (
                <div
                  key={item.id}
                  className="cases-menu-item"
                  onClick={() => changeCase(i)}
                  style={{
                    position:"relative",
                    display:"flex",
                    alignItems:"center",
                    gap:"18px",
                    padding:"18px 16px 18px 56px",
                    cursor:"pointer",
                    borderRadius:"12px",
                    background: isActive ? "rgba(255,255,255,0.04)" : "transparent",
                    border: isActive ? "1px solid rgba(62,207,142,0.15)" : "1px solid transparent",
                    marginBottom:"6px",
                    transition:"all .35s cubic-bezier(.23,1,.32,1)",
                    opacity:entered?1:0,
                    animation:entered?`rowIn .5s ease ${delay}ms both`:"none",
                  }}
                  onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = "rgba(255,255,255,0.025)"; }}
                  onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = "transparent"; }}
                >
                  <div style={{
                    position:"absolute", left:"26px",
                    width:"13px", height:"13px", borderRadius:"50%",
                    background: isActive ? P.orange : "transparent",
                    border:`1px solid ${isActive?P.orange:"rgba(255,255,255,0.15)"}`,
                    boxShadow: isActive ? `0 0 16px ${P.orange}66` : "none",
                    transition:"all .35s ease",
                    animation: (!isMobile && isActive) ? "pulse 2s ease-in-out infinite" : "none",
                    zIndex:2,
                  }}/>

                  <span style={{
                    fontFamily:"'Space Mono',monospace",
                    fontSize:"10px", letterSpacing:"2px",
                    color: isActive ? P.orange : "rgba(255,255,255,0.5)",
                    transition:"color .35s ease",
                    minWidth:"20px",
                  }}>{item.num}</span>

                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{
                      fontFamily:"'Instrument Serif',serif",
                      fontSize:"clamp(15px,1.5vw,18px)",
                      fontWeight:"400",
                      color: isActive ? P.warm : "rgba(255,255,255,0.7)",
                      lineHeight:"1.2",
                      letterSpacing:"-.3px",
                      transition:"color .35s ease",
                      whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis",
                    }}>{item.title}</div>

                    <div style={{
                      fontFamily:"'Space Mono',monospace",
                      fontSize:"9px",
                      color: isActive ? P.orange : "rgba(255,255,255,0.45)",
                      letterSpacing:"2px", textTransform:"uppercase",
                      marginTop:"3px",
                      transition:"color .35s ease",
                    }}>{item.cat} · {item.tagline}</div>
                  </div>

                  <div style={{
                    fontFamily:"'Space Mono',monospace",
                    fontSize:"11px", fontWeight:"700",
                    color: isActive ? P.orange : "rgba(255,255,255,0.42)",
                    background: isActive ? "rgba(62,207,142,0.12)" : "rgba(255,255,255,0.05)",
                    border:`1px solid ${isActive?"rgba(62,207,142,0.25)":"transparent"}`,
                    padding:"3px 8px", borderRadius:"6px",
                    transition:"all .35s ease",
                    whiteSpace:"nowrap",
                  }}>{item.result}</div>

                  {isActive && (
                    <div style={{
                      position:"absolute", bottom:0, left:"56px", right:"16px", height:"1px",
                      background:`linear-gradient(90deg,${P.orange}66,transparent)`,
                    }}/>
                  )}
                </div>
              );
            })}
          </div>

          {/* ─── RIGHT: FEATURE STAGE ─── */}
          <div ref={stageRef} style={{
            position:"relative",
            scrollMarginTop:"72px",
            background:"rgba(255,255,255,0.025)",
            border:`1px solid ${P.border}`,
            borderRadius:"20px",
            overflow:"hidden",
            minHeight:"520px",
            display:"flex",
            flexDirection:"column",
          }}>
            {!isMobile && <ScanLine active={!transitioning} />}

            <div style={{
              flex:1, display:"flex", flexDirection:"column",
              opacity: transitioning ? 0 : 1,
              transform: transitioning ? "translateY(8px)" : "translateY(0)",
              transition:"opacity .3s ease, transform .3s ease",
            }}>
              {/* ─── PREVIEW MODE: scrollable case preview (sempre visível) ─── */}
              <div
                ref={previewScrollRef}
                className={`case-preview-scroll${quadroFixo(CASE_PREVIEWS[c.visual]?.[caseVariant]?.id ?? "") ? " case-preview-galeria" : ""}`}
                style={{
                  height:"420px",
                  overflowY:"auto",
                  overflowX:"hidden",
                  position:"relative",
                  borderBottom:`1px solid rgba(255,255,255,0.05)`,
                  scrollbarWidth:"thin",
                  scrollbarColor:"rgba(62,207,142,0.3) transparent",
                }}
              >
                {/* Sticky top bar: category badge + variant indicator (galerias e sites ficam sem ela: o espaço vai para a tela) */}
                {!quadroFixo(CASE_PREVIEWS[c.visual]?.[caseVariant]?.id ?? "") && <div style={{
                  position:"sticky", top:0, zIndex:5,
                  display:"flex", justifyContent:"space-between", alignItems:"center",
                  padding:"6px 12px",
                  background:"rgba(0,0,0,0.7)",
                  backdropFilter:"blur(8px)",
                  WebkitBackdropFilter:"blur(8px)",
                  borderBottom:"1px solid rgba(255,255,255,0.06)",
                }}>
                  <span style={{
                    fontFamily:"'Space Mono',monospace",
                    fontSize:"8px", letterSpacing:"2px", textTransform:"uppercase",
                    color:P.orange,
                    background:"rgba(62,207,142,0.12)",
                    border:"1px solid rgba(62,207,142,0.2)",
                    padding:"2px 8px", borderRadius:"100px",
                  }}>{c.cat}</span>
                  <span style={{
                    fontFamily:"'Space Mono',monospace",
                    fontSize:"8px", letterSpacing:"1px",
                    color:"rgba(255,255,255,0.4)",
                  }}>{contAtual}/{contTotal}</span>
                </div>}

                {/* Preview content with fade transition */}
                <div style={{
                  opacity: previewFading ? 0 : 1,
                  transition:"opacity .15s ease",
                }}>
                  <Suspense fallback={<div style={{ width: "100%", height: "100%" }} />}>
                    <FitPreview scrollerRef={previewScrollRef} fit={!quadroFixo(CASE_PREVIEWS[c.visual]?.[caseVariant]?.id ?? "")}>
                      <CasePreviewRenderer caseType={c.visual} variant={caseVariant} tela={caseTela} onTela={setCaseTela} />
                    </FitPreview>
                  </Suspense>
                </div>
              </div>

              <div style={{ padding: isMobile ? "20px 18px 24px" : "18px 28px 28px", flex:1, display:"flex", flexDirection:"column" }}>
                <div style={{ display:"grid", gridTemplateColumns:"1fr auto", gap:"16px", alignItems:"center", marginBottom:"10px" }}>
                  <div>
                    <h3 style={{
                      fontFamily:"'Instrument Serif',serif",
                      fontSize:"clamp(20px,1.9vw,24px)",
                      fontWeight:"400", letterSpacing:"-.5px", lineHeight:"1.1",
                      color:P.warm, margin:"0 0 4px",
                    }}>{c.title}</h3>

                    <p style={{
                      fontFamily:"'DM Sans',sans-serif",
                      fontSize:"12px", fontWeight:"600",
                      color:P.orange, letterSpacing:".8px",
                      textTransform:"uppercase", margin:0,
                    }}>{c.tagline}</p>
                  </div>

                  <div style={{ animation: isMobile ? 'none' : "floatY 3s ease-in-out infinite" }}>
                    <AnimResult value={c.result} label={c.resultLabel} active={!transitioning} />
                  </div>
                </div>

                <div style={{ height:"1px", background:`linear-gradient(90deg,${P.orange}55,rgba(255,255,255,0.04) 50%,transparent)`, marginBottom:"10px" }}/>

                <p style={{
                  fontFamily:"'DM Sans',sans-serif",
                  fontSize:"13px", lineHeight:"1.55",
                  color:P.neutral,
                  margin:"0 0 12px", flex:1,
                }}>{resolvedDesc}</p>

                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:"8px 12px", marginTop:"auto" }}>
                  <div style={{ display:"flex", gap:"6px", flexWrap:"wrap" }}>
                    {resolvedTags.map(t=>(
                      <span key={t} style={{
                        fontFamily:"'Space Mono',monospace",
                        fontSize:"9px", letterSpacing:"1px",
                        color:"rgba(255,255,255,0.3)",
                        border:"1px solid rgba(255,255,255,0.08)",
                        padding:"2px 9px", borderRadius:"4px",
                      }}>{t}</span>
                    ))}
                  </div>

                  <div style={{ display:"flex", gap:"8px", alignItems:"center" }}>
                    <span style={{
                      fontFamily:"'Space Mono',monospace",
                      fontSize:"9px", color:"rgba(255,255,255,0.35)",
                      letterSpacing:"1px", padding:"0 2px",
                    }}>{contAtual}/{contTotal}</span>
                    <LiquidMetalIconButton
                      label="←"
                      ariaLabel="Tela anterior"
                      onClick={()=>irPara(posVoltar)}
                      disabled={!posVoltar}
                      highlighted={!posVoltar}
                    />
                    <LiquidMetalIconButton
                      label="→"
                      ariaLabel="Próxima tela"
                      onClick={()=>irPara(posAvancar)}
                      disabled={!posAvancar}
                      highlighted={!posAvancar}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div style={{
              position:"absolute", bottom:0, left:0, right:0, height:"2px",
              background:"rgba(255,255,255,0.04)",
            }}>
              <div style={{
                height:"100%",
                width:`${((active+1)/CASES.length)*100}%`,
                background:`linear-gradient(90deg,${P.orange},${P.orangeAlt})`,
                transition:"width .6s cubic-bezier(.23,1,.32,1)",
                boxShadow:`0 0 10px ${P.orange}66`,
              }}/>
            </div>
          </div>
        </div>

        {/* ══ FOOTER ROW ══ */}
        <div style={{
          marginTop:"56px",
          display:"flex", justifyContent:"space-between", alignItems:"center",
          borderTop:"1px solid rgba(255,255,255,0.05)",
          paddingTop:"32px",
          opacity:entered?1:0,
          animation:entered?"panelIn .7s ease .4s both":"none",
          flexWrap:"wrap", gap:"20px",
        }}>
          <div style={{ display:"flex", gap:"40px" }}>
            {[
              ["72h","Primeiro protótipo"],
              ["8","Verticais"],
              ["0","Lock-in"],
            ].map(([v,l],i)=>(
              <div key={i} style={{ animation: isMobile ? 'none' : `floatY ${2.5+i*.5}s ease-in-out infinite`, animationDelay: isMobile ? '0s' : `${i*.25}s` }}>
                <div style={{ fontFamily:"'Instrument Serif',serif", fontSize:"28px", fontStyle:"italic", color:P.orange, lineHeight:1, textShadow:`0 0 20px ${P.orange}44` }}>{v}</div>
                <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"8px", color:"rgba(255,255,255,0.25)", letterSpacing:"2px", marginTop:"4px", textTransform:"uppercase" }}>{l}</div>
              </div>
            ))}
          </div>

          <LiquidMetalButton label={`${t('cases', 'verTodos')} →`} to="/cases" size="wide" />
        </div>
      </div>
    </section>
  );
}
