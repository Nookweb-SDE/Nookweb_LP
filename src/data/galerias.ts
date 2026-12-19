import type { GaleriaTelasProps } from "../components/cases/previews/GaleriaTelasPreview";

export const GALERIAS: Record<string, GaleriaTelasProps> = {
  "site-latem-telas": { slug: "latem", titulo: "Lá Tem", dominio: "latematacadista.com.br", telas: ["Início", "Catálogo", "Produto", "Login", "Área do cliente", "Painel de gestão"] },
  "app-nookpet-telas": { slug: "nookpet", titulo: "Nookpet", dominio: "nookpet", aparelho: "celular", telas: ["Início", "Destaques", "Serviços", "Mais serviços", "Contato"] },
  "saas-nooktrack-telas": { slug: "nooktrack", titulo: "NookTrack", dominio: "nooktrack.com.br", telas: ["Site", "Login", "Visão geral", "Mapa", "Histórico", "Alertas"] },
  "saas-erp-telas": { slug: "erp-industrial", titulo: "ERP Industrial", dominio: "erp industrial", telas: ["Login", "Painel", "Produção", "Pedidos", "Expedição", "Motorista"] },
  "ecommerce-blackice-telas": { slug: "blackice", titulo: "Black Ice", dominio: "blackiceconfeccoes.com.br", telas: ["Início", "Coleção", "Produto", "Carrinho", "Login", "Painel da loja"] },
};
