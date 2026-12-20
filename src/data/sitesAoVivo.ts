/* Sites inteiros exibidos em iframe (com capa de reserva). Capas em /public/cases/sites/<slug>/capa.webp */
export interface SiteAoVivo {
  slug: string;
  titulo: string;
  dominio: string;
  url: string;
  /** Se o site só permite ser embutido em certos domínios (CSP frame-ancestors), lista aqui. Fora deles fica a capa. */
  embutirApenasEm?: string[];
}

export const SITES_AO_VIVO: Record<string, SiteAoVivo> = {
  "site-izai": { slug: "izai", titulo: "izai.dev", dominio: "izai.dev", url: "https://izai.dev/" },
  "site-impulsotech": { slug: "impulsotech", titulo: "Impulsotech", dominio: "impulsotech.dev", url: "https://impulsotech.dev/" },
  "site-monosphera": { slug: "monosphera", titulo: "Monosphera", dominio: "monosphera-aegis.vercel.app", url: "https://monosphera-aegis.vercel.app/", embutirApenasEm: ["nookweb.com.br", "www.nookweb.com.br"] },
  "site-grupowr2": { slug: "grupowr2", titulo: "Grupo WR2 Serviços", dominio: "grupowr2servicos.com.br", url: "https://grupowr2servicos.com.br" },
};

/** Origens que a varredura aceita em iframe. */
export const ORIGENS_IFRAME_PERMITIDAS = [
  "izai.dev",
  "impulsotech.dev",
  "monosphera-aegis.vercel.app",
  "grupowr2servicos.com.br",
];
