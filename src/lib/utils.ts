import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Zoom aplicado pela folha de estilo em monitores grandes (--z). Medidas de getBoundingClientRect e de mouse vem em px da tela; o layout usa px divididos por este fator. */
export function zoomDaPagina(): number {
  if (typeof document === 'undefined') return 1
  const z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--z'))
  return z > 0 ? z : 1
}
