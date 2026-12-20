import { describe, test, expect } from "vitest";
import fs from "node:fs";
import { CASES } from "../casesMenu";
import { CASE_PREVIEWS } from "../casePreviews";
import { GALERIAS } from "../galerias";
import { SITES_AO_VIVO } from "../sitesAoVivo";

describe("menu de cases", () => {
  test("menu na ordem aprovada", () => {
    expect(CASES.map(c => c.num)).toEqual(["01","02","03","04","05","06","07","08"]);
    expect(CASES.map(c => c.visual)).toEqual(["site","ecommerce","app","saas","baas","seguranca","ai-corporativa","erp"]);
    expect(CASES[6].visual).toBe("ai-corporativa");
    expect(CASES[7]).toMatchObject({ title: "ERP Industrial", visual: "erp" });
    expect(CASES.some(c => c.visual === "lowcode")).toBe(false);
  });
  test("05 é Segurança e Pentest, sem N8N", () => {
    expect(CASES[5]).toMatchObject({ visual: "seguranca" });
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
  test("sites na ordem, sem hambúrguer e sem tela repetida entre etiquetas", () => {
    const ids = (k: string) => CASE_PREVIEWS[k].map(p => p.id);
    expect(ids("site").slice(0, 6)).toEqual(["site-izai","site-impulsotech","site-monosphera","site-grupowr2","site-nooktrack-telas","site-revivaz"]);
    expect(ids("site")).not.toContain("site-foodie");
    expect(ids("ecommerce")).toEqual(["ecommerce-blackice-telas","ecommerce-latem-telas"]);
    expect(ids("app")).not.toContain("app-revivaz");
    expect(ids("saas")).not.toContain("saas-nookpet");
    expect(ids("ai-corporativa")).toEqual(["ai-nookstudio-telas"]);
    expect(GALERIAS["saas-nooktrack-telas"].telas).not.toContain("Site");
    expect(GALERIAS["saas-erp-telas"].telas).toHaveLength(7);
    for (const id of ids("site")) if (SITES_AO_VIVO[id]) expect(fs.existsSync(`public/cases/sites/${SITES_AO_VIVO[id].slug}/capa.webp`)).toBe(true);
    expect(fs.existsSync("public/case-graphics/tasty burger.svg")).toBe(false);
  });
  test("selo da IA Corporativa não é 0%", () => {
    expect(CASES[6].result).not.toMatch(/^0\s*%$/);
  });
  test("cada tela de galeria existe em disco", () => {
    for (const g of Object.values(GALERIAS)) g.telas.forEach((_, i) =>
      expect(fs.existsSync(`public/cases/telas/${g.slug}/${i + 1}.webp`)).toBe(true));
  });
});
