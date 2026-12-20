import { lazy, Suspense } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Navbar } from './components/layout/Navbar'
import { WhatsAppFlutuante } from './components/ui/WhatsAppFlutuante'
import { SecaoTardia } from './components/ui/SecaoTardia'
const Footer = lazy(() => import('./components/layout/Footer').then(m => ({ default: m.Footer })))
import { Home } from './pages/Home'
const SuperAdminMonospheraCopy = lazy(() => import('./superadmin-monosphera/SuperAdminApp'))
const ServicosIndex = lazy(() => import('./pages/ServicosIndex').then(m => ({ default: m.ServicosIndex })))
const ServicosPreview = lazy(() => import('./pages/ServicosPreview').then(m => ({ default: m.ServicosPreview })))
const ServicoDetalhe = lazy(() => import('./pages/ServicoDetalhe').then(m => ({ default: m.ServicoDetalhe })))
const CasesIndex = lazy(() => import('./pages/CasesIndex').then(m => ({ default: m.CasesIndex })))
const CaseDetalhe = lazy(() => import('./pages/CaseDetalhe').then(m => ({ default: m.CaseDetalhe })))
const Sobre = lazy(() => import('./pages/Sobre').then(m => ({ default: m.Sobre })))
const BlogIndex = lazy(() => import('./pages/BlogIndex').then(m => ({ default: m.BlogIndex })))
const BlogPost = lazy(() => import('./pages/BlogPost').then(m => ({ default: m.BlogPost })))
const Contato = lazy(() => import('./pages/Contato').then(m => ({ default: m.Contato })))
const PoliticaPrivacidade = lazy(() => import('./pages/PoliticaPrivacidade').then(m => ({ default: m.PoliticaPrivacidade })))
const Termos = lazy(() => import('./pages/Termos').then(m => ({ default: m.Termos })))
const NotFound = lazy(() => import('./pages/NotFound').then(m => ({ default: m.NotFound })))

export default function App() {
  const location = useLocation()
  const isSuperAdminPreview = location.pathname.startsWith('/superadmin-preview')
  const isHome = location.pathname === '/'
  const mainClass = `min-h-[var(--vh)] min-h-[var(--dvh)] flex flex-col${isHome ? '' : ' main-safe-top'}`

  return (
    <>
      <Helmet>
        <title>Nookweb · Holding Digital | Sistema Certo, Na Hora Certa</title>
        <meta name="description" content="Apps inteligentes até 90% mais barato e 10x mais rápido. Sites, E-commerce, SaaS, ERP, IA." />
      </Helmet>
      {!isSuperAdminPreview && <Navbar />}
      {!isSuperAdminPreview && <WhatsAppFlutuante />}
      <div className={mainClass}>
        <Suspense fallback={null}>
        <Routes>
          <Route path="/superadmin-preview/*" element={<SuperAdminMonospheraCopy />} />
          <Route path="/" element={<Home />} />
          <Route path="/servicos" element={<ServicosIndex />} />
          <Route path="/servicos-preview" element={<ServicosPreview />} />
          <Route path="/servicos/:slug" element={<ServicoDetalhe />} />
          <Route path="/cases" element={<CasesIndex />} />
          <Route path="/cases/:slug" element={<CaseDetalhe />} />
          <Route path="/sobre" element={<Sobre />} />
          <Route path="/blog" element={<BlogIndex />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/contato" element={<Contato />} />
          <Route path="/politica-privacidade" element={<PoliticaPrivacidade />} />
          <Route path="/termos" element={<Termos />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </div>
      {!isSuperAdminPreview && <SecaoTardia minHeight={[900, 600]} margem="300px" imediata={!isHome}><Footer /></SecaoTardia>}
    </>
  )
}
