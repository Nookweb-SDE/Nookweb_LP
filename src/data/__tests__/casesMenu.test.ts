import { describe, test, expect } from "vitest";
import fs from "node:fs";
import { CASES } from "../casesMenu";
import { CASE_PREVIEWS } from "../casePreviews";
import { GALERIAS } from "../galerias";

describe("menu de cases", () => {
  test("menu na ordem aprovada", () => {
    expect(CASES.map(c => c.num)).toEqual(["01","02","03","04","05","06","07","08"]);
    expect(CASES[6].visual).toBe("ai-corporativa");
    expect(CASES[7]).toMatchObject({ title: "ERP Industrial", visual: "erp" });
    expect(CASES.some(c => c.visual === "lowcode")).toBe(false);
  });
  test("05 é Segurança e Pentest, sem N8N", () => {
    expect(CASES[4]).toMatchObject({ visual: "seguranca" });
    expect(CASES.some(c => c.visual === "n8n")).toBe(false);
    expect(CASE_PREVIEWS.n8n).toBeUndefined();
  });
  test("NookStudio abre o 07 e licitação é variante do 03", () => {
    expect(CASE_PREVIEWS["ai-corporativa"][0].id).toBe("ai-nookstudio-telas");
    expect(CASE_PREVIEWS.saas.some(p => p.id === "saas-licitacao-telas")).toBe(true);
    expect(GALERIAS["saas-licitacao-telas"].slug).toBe("licitacao");
  });
  test("todo item do menu tem preview", () => {
    for (const c of CASES) expect(CASE_PREVIEWS[c.visual]?.length ?? 0).toBeGreaterThan(0);
  });
  test("ERP saiu de SaaS", () => {
    expect(CASE_PREVIEWS.saas.some(p => p.id === "saas-erp-telas")).toBe(false);
  });
  test("selo da IA Corporativa não é 0%", () => {
    expect(CASES[6].result).not.toMatch(/^0\s*%$/);
  });
  test("cada tela de galeria existe em disco", () => {
    for (const g of Object.values(GALERIAS)) g.telas.forEach((_, i) =>
      expect(fs.existsSync(`public/cases/telas/${g.slug}/${i + 1}.webp`)).toBe(true));
  });
});
