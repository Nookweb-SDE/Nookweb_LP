import { useEffect } from "react";
import { observarVisivel } from "./useVisivel";

/**
 * Marca cada <section> fora da tela com a classe `fora-da-tela` (globals.css pausa toda animacao CSS
 * dentro dela). Um unico passe para a pagina: secoes que montam depois (lazy) entram sozinhas.
 */
export function useAnimacoesSoVisiveis(raiz: React.RefObject<HTMLElement>) {
  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const paradores = new Map<Element, () => void>();
    const registrar = (sec: Element) => {
      if (paradores.has(sec)) return;
      paradores.set(sec, observarVisivel(sec, "100px", visivel => sec.classList.toggle("fora-da-tela", !visivel)));
    };
    const varrer = () => {
      el.querySelectorAll("section").forEach(registrar);
      paradores.forEach((parar, sec) => {
        if (!sec.isConnected) { parar(); paradores.delete(sec); }
      });
    };
    varrer();
    /* uma varredura por quadro, nao uma por mutacao */
    let raf = 0;
    const mo = new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; varrer(); }); });
    mo.observe(el, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      cancelAnimationFrame(raf);
      paradores.forEach(p => p());
    };
  }, [raiz]);
}
