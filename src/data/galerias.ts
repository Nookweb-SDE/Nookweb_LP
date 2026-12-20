import type { GaleriaTelasProps } from "../components/cases/previews/GaleriaTelasPreview";

export const GALERIAS: Record<string, GaleriaTelasProps> = {
  "ecommerce-latem-telas": { slug: "latem", titulo: "Lá Tem", dominio: "latematacadista.com.br", telas: ["Início", "Catálogo", "Produto", "Login", "Área do cliente", "Painel de gestão"] },
  "app-nookpet-telas": { slug: "nookpet", titulo: "Nookpet", dominio: "nookpet", aparelho: "celular", telas: ["Início", "Destaques", "Serviços", "Mais serviços", "Contato"] },
  "saas-nooktrack-telas": { slug: "nooktrack", titulo: "NookTrack", dominio: "nooktrack.com.br", telas: ["Login", "Visão geral", "Mapa", "Histórico", "Alertas"] },
  "site-nooktrack-telas": { slug: "nooktrack-site", titulo: "NookTrack", dominio: "nooktrack.com.br", aoVivo: "https://nooktrack.com.br", telas: ["Início", "O que é", "Ponta a ponta"] },
  "saas-erp-telas": { slug: "erp-industrial", titulo: "ERP Industrial", dominio: "erp industrial", telas: ["Login", "Painel", "Produção", "Pedidos", "Expedição", "Motorista", "Galpão 3D"] },
  "ecommerce-blackice-telas": { slug: "blackice", titulo: "Black Ice", dominio: "blackiceconfeccoes.com.br", telas: ["Início", "Coleção", "Produto", "Carrinho", "Login"] },
  "site-revivaz": { slug: "revivaz", titulo: "Revivaz", dominio: "revivaz.vercel.app", aoVivo: "https://revivaz.vercel.app/", telas: ["Início", "Encontros", "Acolhimento", "Sua conta"] },
  "saas-monosphera-dashboard": { slug: "monosphera-painel", titulo: "Monosphera Aegis", dominio: "monosphera-aegis.vercel.app", aoVivo: "https://monosphera-aegis.vercel.app/dashboard-preview", telas: ["Painel"] },
  "seguranca-telas": { slug: "seguranca", titulo: "Segurança e Pentest", dominio: "pentest · ambiente de teste", aparelho: "pc", telas: ["Painel de segurança", "Relatório em português", "Falha em detalhe"] },
  "ai-nookstudio-telas": { slug: "nookstudio", titulo: "NookStudio, a IDE própria do grupo Nookweb", dominio: "nookstudio · ide", aparelho: "pc", telas: ["Escritório de agentes", "Conselho e equipe"] },
  "saas-licitacao-telas": { slug: "licitacao", titulo: "Sistema de licitação", dominio: "licitacoes · sistema", aparelho: "pc", telas: ["Vitórias e lucro", "Itens ganhos", "Disputa"] },
};
