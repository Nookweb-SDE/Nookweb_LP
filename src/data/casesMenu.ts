/* Menu da seção Cases (dados puros, testável sem React) */
export interface CaseMenuItem {
  id: number;
  num: string;
  cat: string;
  title: string;
  tagline: string;
  desc: string;
  tags: string[];
  visual: string;
  result: string;
  resultLabel: string;
}

/* Tipos de solução — genéricos e escaláveis (sem nichos fixos) */
export const CASES: CaseMenuItem[] = [
  {
    id: 1, num: "01", cat: "Sites",
    title: "Sites de Alta Conversão",
    tagline: "Landings que convertem",
    result: "+240%", resultLabel: "Taxa de conversão",
    desc: "One-page premium com animações GSAP, prova social dinâmica e A/B testing. Tipo: landing de alto impacto: entrega leads qualificados em 48h do launch.",
    tags: ["React", "GSAP", "Analytics", "SEO"],
    visual: "site",
  },
  {
    id: 2, num: "02", cat: "E-commerce",
    title: "E-commerce",
    tagline: "Lojas que vendem de verdade",
    result: "3×",   resultLabel: "Conversão",
    desc: "Loja completa com catálogo, carrinho, checkout e pagamentos integrados. Do design ao deploy em produção.",
    tags: ["React", "Medusa", "Asaas", "Stripe", "Docker"],
    visual: "ecommerce",
  },
  {
    id: 3, num: "03", cat: "Apps",
    title: "Aplicativos Mobile",
    tagline: "Nativo iOS + Android",
    result: "4wk",   resultLabel: "Do wireframe ao ar",
    desc: "Tipo: app mobile nativo: autenticação, geolocalização e push. Validação de mercado antes do investimento total.",
    tags: ["Flutter", "Firebase", "Maps API"],
    visual: "app",
  },
  {
    id: 4, num: "04", cat: "SaaS",
    title: "Plataformas SaaS",
    tagline: "Fintech, logística, educação, saúde, B2B",
    result: "12k",   resultLabel: "Usuários/mês",
    desc: "SaaS para múltiplos segmentos: fintech, logística, educação, saúde, marketplaces B2B, CRM interno, automação de vendas e painéis operacionais. Arquitetura multi-tenant, billing white-label e analytics em tempo real. Do conceito à escala em 8 semanas. Inclui um sistema de licitação com funil de vitórias, notas de empenho e disputa.",
    tags: ["Next.js", "Supabase", "Stripe", "AWS"],
    visual: "saas",
  },
  {
    id: 5, num: "05", cat: "BaaS",
    title: "BaaS & Infraestrutura",
    tagline: "APIs e compliance",
    result: "99.9%", resultLabel: "Uptime garantido",
    desc: "Tipo: infra bancária: KYC, transações, webhooks e painel de compliance. Deploy em AWS com SLA enterprise.",
    tags: ["Node.js", "AWS Lambda", "Stripe", "KYC"],
    visual: "baas",
  },
  {
    id: 6, num: "06", cat: "Segurança",
    title: "Segurança e Pentest",
    tagline: "Pentest · Relatório em português",
    result: "OWASP", resultLabel: "Pentest real com ZAP",
    desc: "Muitos sistemas feitos com IA ou vibecoding vão ao ar com portas abertas. Testamos como um invasor, num ambiente controlado, e entregamos o relatório em português. Na prática: varredura com OWASP ZAP, cada falha explicada e o que corrigir primeiro. Só testamos com autorização, em ambiente de teste.",
    tags: ["OWASP", "ZAP", "Pentest", "Relatório"],
    visual: "seguranca",
  },
  {
    id: 7, num: "07", cat: "IA",
    title: "IA Corporativa Local",
    tagline: "On-premise · RAG · Self-service",
    result: "100%", resultLabel: "Processamento local",
    desc: "IA generativa dentro da empresa: modelo de linguagem rodando no servidor da empresa, base de conhecimento própria com RAG, relatórios em português que viram SQL e dashboard. Privacidade e controle operacional totais.",
    tags: ["On-premise", "RAG", "Supabase", "Docker"],
    visual: "ai-corporativa",
  },
  {
    id: 8, num: "08", cat: "ERP",
    title: "ERP Industrial",
    tagline: "Gestão de fábrica · Produção · Expedição",
    result: "ERP", resultLabel: "Da coleta à expedição",
    desc: "ERP sob medida para operação industrial: produção, pedidos, expedição e app do motorista num só sistema, com painel de gestão em tempo real.",
    tags: ["React", "Node.js", "PostgreSQL", "Mobile"],
    visual: "erp",
  },
];
