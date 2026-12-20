/** true no celular, em tela de toque ou com "reduzir movimento": desliga efeitos pesados (WebGL, cursor, loops). */
export function usaMovimentoLeve(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  const consultas = ["(max-width: 767px)", "(pointer: coarse)", "(prefers-reduced-motion: reduce)"];
  return consultas.some(q => window.matchMedia(q).matches);
}
