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
    const varrer = () => el.querySelectorAll("section").forEach(registrar);
    varrer();
    const mo = new MutationObserver(varrer);
    mo.observe(el, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      paradores.forEach(p => p());
    };
  }, [raiz]);
}
