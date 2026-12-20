/** Navegacao das setas do case: anda pelas telas da galeria e, no fim, pela proxima variante. */
export interface Posicao {
  variante: number;
  tela: number;
}

export interface EstadoNavegacao extends Posicao {
  /** Quantidade de telas de cada variante (galeria = N; sem galeria = 0 ou 1). */
  telasPorVariante: number[];
}

export type Direcao = "avancar" | "voltar";

const telasDe = (e: EstadoNavegacao, v: number) => Math.max(1, e.telasPorVariante[v] ?? 1);

/** Proxima posicao, ou null quando nao ha para onde ir. */
export function proximaPosicao(e: EstadoNavegacao, direcao: Direcao): Posicao | null {
  const totalVariantes = Math.max(1, e.telasPorVariante.length);
  const total = telasDe(e, e.variante);
  if (direcao === "avancar") {
    if (e.tela < total - 1) return { variante: e.variante, tela: e.tela + 1 };
    if (e.variante < totalVariantes - 1) return { variante: e.variante + 1, tela: 0 };
    return null;
  }
  if (e.tela > 0) return { variante: e.variante, tela: e.tela - 1 };
  if (e.variante > 0) return { variante: e.variante - 1, tela: telasDe(e, e.variante - 1) - 1 };
  return null;
}

/** Posicao corrida (1 a total) somando as telas de todas as variantes. */
export function contador(e: EstadoNavegacao): { atual: number; total: number } {
  const n = Math.max(1, e.telasPorVariante.length);
  let antes = 0;
  let total = 0;
  for (let v = 0; v < n; v++) {
    if (v < e.variante) antes += telasDe(e, v);
    total += telasDe(e, v);
  }
  return { atual: antes + e.tela + 1, total };
}
