import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { useVisivel } from "@/hooks/useVisivel";

interface Props {
  /** Altura reservada [celular, desktop] enquanto a secao nao montou (medida nas secoes reais, evita salto de layout). */
  minHeight: [number, number];
  /** id da secao: o ancora (#cases) funciona antes de ela montar e forca a montagem. */
  id?: string;
  /** Mantem a faixa escura para a barra de navegacao enquanto a secao nao existe. */
  escura?: boolean;
  margem?: string;
  /** Monta ja na primeira renderizacao (paginas curtas, onde a reserva ficaria visivel). */
  imediata?: boolean;
  children: ReactNode;
}

/* Depois do carregamento inicial (evento load + um respiro do navegador), as secoes abaixo da dobra
   podem montar: o primeiro quadro (LCP) nao disputa a CPU com elas. */
let paginaPronta = false;
const esperando = new Set<() => void>();
function liberar() {
  paginaPronta = true;
  esperando.forEach(f => f());
  esperando.clear();
}
if (typeof window !== "undefined") {
  const apos = () => {
    const ocioso = (window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    if (ocioso) ocioso(liberar, { timeout: 1500 });
    else setTimeout(liberar, 800);
  };
  if (document.readyState === "complete") apos();
  else window.addEventListener("load", apos, { once: true });
}
/* Fila: uma secao por vez, com respiro entre elas, para nao juntar tudo numa tarefa longa */
let fimDaFila = 0;
function naFila(f: () => void): () => void {
  const agora = Date.now();
  const quando = Math.max(agora, fimDaFila);
  fimDaFila = quando + 250;
  const t = setTimeout(f, quando - agora);
  return () => clearTimeout(t);
}

function usarPaginaPronta(): boolean {
  const [pronta, setPronta] = useState(paginaPronta);
  useEffect(() => {
    if (paginaPronta) { setPronta(true); return; }
    const f = () => setPronta(true);
    esperando.add(f);
    return () => { esperando.delete(f); };
  }, []);
  return pronta;
}

/** Monta os filhos (normalmente um componente React.lazy) so quando a area chega perto da tela. */
export function SecaoTardia({ minHeight, id, escura, margem = "600px", imediata, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const visivel = useVisivel(ref, margem);
  const pronta = usarPaginaPronta();
  const [montada, setMontada] = useState(
    () => !!imediata || (typeof window !== "undefined" && !!id && window.location.hash === `#${id}`),
  );
  useEffect(() => {
    if (!visivel || !pronta) return;
    return naFila(() => setMontada(true));
  }, [visivel, pronta]);
  useEffect(() => { if (imediata) setMontada(true); }, [imediata]);
  useEffect(() => {
    if (!id) return;
    const aoMudarHash = () => { if (window.location.hash === `#${id}`) setMontada(true); };
    window.addEventListener("hashchange", aoMudarHash);
    return () => window.removeEventListener("hashchange", aoMudarHash);
  }, [id]);

  const reserva = (comRef: boolean) => (
    <div
      ref={comRef ? ref : undefined}
      id={id}
      data-dark-section={escura ? "" : undefined}
      className="secao-reserva"
      style={{ ["--h-m" as string]: `${minHeight[0]}px`, ["--h-d" as string]: `${minHeight[1]}px`, background: escura ? "#000" : undefined }}
      aria-hidden="true"
    />
  );

  if (!montada) return reserva(true);
  return (
    <Suspense fallback={reserva(false)}>
      {children}
      {id && <IrParaHash id={id} />}
    </Suspense>
  );
}

/** Depois que a secao carrega, se o endereco aponta para ela (#cases), reposiciona: o espaco reservado tinha altura estimada.
    Repete enquanto as secoes acima montam, e para de vez no primeiro gesto do visitante (roda, toque, teclado). */
function IrParaHash({ id }: { id: string }) {
  useEffect(() => {
    if (window.location.hash !== `#${id}`) return;
    let ativo = true;
    const parar = () => { ativo = false; limpar(); };
    const ir = () => { if (ativo) document.getElementById(id)?.scrollIntoView({ block: "start" }); };
    const eventos = ["wheel", "touchstart", "keydown", "mousedown"] as const;
    const limpar = () => eventos.forEach(e => window.removeEventListener(e, parar));
    eventos.forEach(e => window.addEventListener(e, parar, { passive: true }));
    ir();
    const ts = [400, 1500, 3000].map(ms => setTimeout(ir, ms));
    return () => { ativo = false; limpar(); ts.forEach(clearTimeout); };
  }, [id]);
  return null;
}
