import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import NookpetVideo from "./NookpetVideo";

const g = globalThis as unknown as { window?: unknown };
const usar = (reduzido: boolean, largo = true) => {
  g.window = { matchMedia: (q: string) => ({ matches: q.includes("reduce") ? reduzido : largo, addEventListener() {}, removeEventListener() {} }) };
};
afterEach(() => { delete g.window; });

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
});
