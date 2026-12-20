import { describe, test, expect } from "vitest";
import { proximaPosicao, contador } from "../navegacaoCases";

const galeria = { variante: 0, tela: 0, telasPorVariante: [7] };

describe("setas dos cases", () => {
  test("avanca pelas telas da galeria", () => {
    expect(proximaPosicao(galeria, "avancar")).toEqual({ variante: 0, tela: 1 });
    expect(proximaPosicao({ ...galeria, tela: 5 }, "avancar")).toEqual({ variante: 0, tela: 6 });
  });
  test("ultima tela sem outra variante: nao ha para onde ir", () => {
    expect(proximaPosicao({ ...galeria, tela: 6 }, "avancar")).toBeNull();
  });
  test("primeira tela sem variante anterior: nao volta", () => {
    expect(proximaPosicao(galeria, "voltar")).toBeNull();
  });
  test("volta pela tela anterior", () => {
    expect(proximaPosicao({ ...galeria, tela: 3 }, "voltar")).toEqual({ variante: 0, tela: 2 });
  });
  test("fim da galeria passa para a proxima variante na primeira tela", () => {
    const e = { variante: 0, tela: 4, telasPorVariante: [5, 3] };
    expect(proximaPosicao(e, "avancar")).toEqual({ variante: 1, tela: 0 });
  });
  test("inicio da variante volta para a ultima tela da anterior", () => {
    const e = { variante: 1, tela: 0, telasPorVariante: [5, 3] };
    expect(proximaPosicao(e, "voltar")).toEqual({ variante: 0, tela: 4 });
  });
  test("sem galeria o comportamento e por variante", () => {
    const e = { variante: 0, tela: 0, telasPorVariante: [0, 0] };
    expect(proximaPosicao(e, "avancar")).toEqual({ variante: 1, tela: 0 });
    expect(proximaPosicao({ ...e, variante: 1 }, "avancar")).toBeNull();
    expect(proximaPosicao({ ...e, variante: 1 }, "voltar")).toEqual({ variante: 0, tela: 0 });
  });
  test("contador corrido", () => {
    expect(contador({ ...galeria, tela: 1 })).toEqual({ atual: 2, total: 7 });
    expect(contador({ variante: 1, tela: 1, telasPorVariante: [5, 3] })).toEqual({ atual: 7, total: 8 });
    expect(contador({ variante: 1, tela: 0, telasPorVariante: [0, 0] })).toEqual({ atual: 2, total: 2 });
  });
});
