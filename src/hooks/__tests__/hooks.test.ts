import { describe, test, expect, afterEach, vi } from "vitest";
import { usaMovimentoLeve } from "../usaMovimentoLeve";
import { observarVisivel } from "../useVisivel";

function mockMatchMedia(ativas: string[]) {
  vi.stubGlobal("window", {
    matchMedia: (q: string) => ({ matches: ativas.includes(q) }),
  });
}

afterEach(() => vi.unstubAllGlobals());

describe("usaMovimentoLeve", () => {
  test("true com pointer: coarse", () => {
    mockMatchMedia(["(pointer: coarse)"]);
    expect(usaMovimentoLeve()).toBe(true);
  });
  test("true com tela estreita", () => {
    mockMatchMedia(["(max-width: 767px)"]);
    expect(usaMovimentoLeve()).toBe(true);
  });
  test("true com reduzir movimento", () => {
    mockMatchMedia(["(prefers-reduced-motion: reduce)"]);
    expect(usaMovimentoLeve()).toBe(true);
  });
  test("false com tudo desligado", () => {
    mockMatchMedia([]);
    expect(usaMovimentoLeve()).toBe(false);
  });
});

describe("observarVisivel", () => {
  test("avisa true ao entrar, false ao sair, e desliga", () => {
    let cb: (e: Array<{ isIntersecting: boolean }>) => void = () => {};
    let opts: IntersectionObserverInit | undefined;
    const disconnect = vi.fn();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(c: typeof cb, o?: IntersectionObserverInit) { cb = c; opts = o; }
        observe() {}
        disconnect = disconnect;
      },
    );
    const vistos: boolean[] = [];
    const parar = observarVisivel({} as Element, "600px", v => vistos.push(v));
    expect(opts?.rootMargin).toBe("600px");
    cb([{ isIntersecting: true }]);
    cb([{ isIntersecting: false }]);
    expect(vistos).toEqual([true, false]);
    parar();
    expect(disconnect).toHaveBeenCalled();
  });
});
