import { lazy, useRef } from 'react'
import { Hero } from '@/components/sections/Hero'
import { Marquee } from '@/components/sections/Marquee'
import { SecaoTardia } from '@/components/ui/SecaoTardia'
import { useAnimacoesSoVisiveis } from '@/hooks/useAnimacoesSoVisiveis'

const Metodologia = lazy(() => import('@/components/sections/Metodologia').then(m => ({ default: m.Metodologia })))
const ServicosSection = lazy(() => import('@/components/sections/ServicosSection').then(m => ({ default: m.ServicosSection })))
const Stats = lazy(() => import('@/components/sections/Stats').then(m => ({ default: m.Stats })))
const IACorporativaSection = lazy(() => import('@/components/sections/IACorporativaSection').then(m => ({ default: m.IACorporativaSection })))
const CasesSection = lazy(() => import('@/components/sections/CasesSection').then(m => ({ default: m.CasesSection })))
const TestemunhosSection = lazy(() => import('@/components/sections/TestemunhosSection').then(m => ({ default: m.TestemunhosSection })))
const Comparativo = lazy(() => import('@/components/sections/Comparativo').then(m => ({ default: m.Comparativo })))

/* Abaixo da primeira dobra, cada secao so carrega e monta perto da tela. */
export function Home() {
  const raiz = useRef<HTMLDivElement>(null)
  useAnimacoesSoVisiveis(raiz)
  return (
    <div ref={raiz}>
      <Hero />
      <Marquee />
      <SecaoTardia id="como-funciona" minHeight={[1155, 754]}><Metodologia /></SecaoTardia>
      <SecaoTardia minHeight={[1530, 1005]}><ServicosSection /></SecaoTardia>
      <SecaoTardia id="stats" minHeight={[1475, 743]} escura><Stats /></SecaoTardia>
      <SecaoTardia id="ia-corporativa" minHeight={[1133, 1058]} escura><IACorporativaSection /></SecaoTardia>
      <SecaoTardia id="cases" minHeight={[2104, 1306]} escura><CasesSection /></SecaoTardia>
      <SecaoTardia id="depoimentos" minHeight={[1245, 1205]}><TestemunhosSection /></SecaoTardia>
      <SecaoTardia minHeight={[1153, 1099]}><Comparativo /></SecaoTardia>
    </div>
  )
}
