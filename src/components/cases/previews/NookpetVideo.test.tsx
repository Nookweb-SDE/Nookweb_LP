import { describe, it, expect, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import NookpetVideo, { usaWebm } from "./NookpetVideo";

const g = globalThis as unknown as { window?: unknown };
const usar = (reduzido: boolean, largo = true) => {
  g.window = { matchMedia: (q: string) => ({ matches: q.includes("reduce") ? reduzido : largo, addEventListener() {}, removeEventListener() {} }) };
};
afterEach(() => { delete g.window; vi.unstubAllGlobals(); });
const navegador = (ua: string, webm: string) => {
  vi.stubGlobal("navigator", { userAgent: ua });
  vi.stubGlobal("document", { createElement: () => ({ canPlayType: () => webm }) });
};
const UA_CHROME = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";
const UA_SAFARI = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15";

describe("NookpetVideo", () => {
  it("toca mudo, em loop, sem pré-carga e com poster", () => {
    usar(false);
    const html = renderToStaticMarkup(<NookpetVideo />);
    expect(html).toMatch(/<video[^>]*\bmuted\b/);
    expect(html).toContain("playsInline".toLowerCase());
    expect(html).toMatch(/\bloop\b/);
    expect(html).toContain('preload="none"');
    expect(html).toContain('poster="/cases/video/nookpet-poster.webp"');
  });
  it("webm vem antes do mp4", () => {
    usar(false);
    const html = renderToStaticMarkup(<NookpetVideo />);
    expect(html.indexOf(".webm")).toBeGreaterThan(-1);
    expect(html.indexOf(".webm")).toBeLessThan(html.indexOf(".mp4"));
  });
  it("só um par de fontes: desktop em tela larga, celular em tela estreita", () => {
    usar(false, true);
    expect(renderToStaticMarkup(<NookpetVideo />)).toContain("nookpet-desktop.webm");
    usar(false, false);
    const html = renderToStaticMarkup(<NookpetVideo />);
    expect(html).toContain("nookpet-celular.webm");
    expect(html).not.toContain("nookpet-desktop");
  });
  it("com movimento reduzido mostra só o poster, sem vídeo", () => {
    usar(true);
    const html = renderToStaticMarkup(<NookpetVideo />);
    expect(html).not.toContain("<video");
    expect(html).toContain('<img src="/cases/video/nookpet-poster.webp"');
  });
  it("Chrome com suporte a VP9 usa o webm; Safari usa só o mp4 com fundo", () => {
    navegador(UA_CHROME, "probably");
    expect(usaWebm()).toBe(true);
    navegador(UA_SAFARI, "maybe");
    expect(usaWebm()).toBe(false);
    usar(false);
    const html = renderToStaticMarkup(<NookpetVideo />);
    expect(html).not.toContain(".webm\"");
    expect(html).toContain("nookpet-desktop.mp4");
  });
  it("sem suporte a VP9 usa o mp4", () => {
    navegador(UA_CHROME, "");
    expect(usaWebm()).toBe(false);
  });
});
