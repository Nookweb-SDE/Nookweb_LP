import { useEffect, useState, type RefObject } from "react";

/** Observa o elemento e chama `aoMudar` a cada entrada/saida da area visivel. Devolve a funcao que desliga. */
export function observarVisivel(
  el: Element,
  margem: string,
  aoMudar: (visivel: boolean) => void,
): () => void {
  if (typeof IntersectionObserver === "undefined") {
    aoMudar(true);
    return () => {};
  }
  const io = new IntersectionObserver(
    entradas => {
      const ultima = entradas[entradas.length - 1];
      if (ultima) aoMudar(ultima.isIntersecting);
    },
    { rootMargin: margem },
  );
  io.observe(el);
  return () => io.disconnect();
}

/** true enquanto o elemento esta na tela (ou a `margem` dela, ex.: "600px"). */
export function useVisivel(ref: RefObject<Element>, margem = "0px"): boolean {
  const [visivel, setVisivel] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return observarVisivel(el, margem, setVisivel);
  }, [ref, margem]);
  return visivel;
}
