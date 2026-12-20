/**
 * Itens do carrossel do Hero.
 * Para usar imagem: coloque o arquivo em public/sites/ e defina image: '/sites/nome-do-arquivo.webp'
 * Imagens dos cards: 900x420 (3x do card de 300x140).
 */
export const HERO_CAROUSEL_ITEMS: { label: string; image?: string; image2x?: string }[] = [
  { label: 'Sites de Alto Impacto', image: '/sites/hero-sites.webp', image2x: '/sites/hero-sites@2x.webp' },
  { label: 'Aplicativos Mobile', image: '/sites/hero-app.webp' },
  { label: 'Plataformas SaaS', image: '/sites/hero-saas.webp' },
  { label: 'Apps de Proteção', image: '/sites/hero-monosphera.webp' },
  { label: 'BaaS & Infraestrutura', image: '/sites/site4.webp' },
  { label: 'Segurança e Pentest', image: '/sites/hero-seguranca.webp' },
  { label: 'UI/UX Design', image: '/sites/site6.webp' },
  { label: 'E-commerce', image: '/sites/hero-ecommerce.webp' },
  { label: 'ERP Industrial', image: '/sites/hero-erp.webp' },
]
