/* ═══════════════════════════════════════════════
   CASE PREVIEW RENDERER — Orchestrator
   Recebe caseType (visual) + variant (0 ou 1)
   e renderiza o template correto com os dados corretos
═══════════════════════════════════════════════ */

import { lazy, Suspense } from "react";
import { CASE_PREVIEWS } from "@/data/casePreviews";
import { GALERIAS } from "@/data/galerias";
const LandingPreview = lazy(() => import("./previews/LandingPreview").then(m => ({ default: m.LandingPreview })))
const NookLeadPreview = lazy(() => import("./previews/NookLeadPreview"))
const LatEmPreview = lazy(() => import("./previews/LatEmPreview"))
const ContPixPreview = lazy(() => import("./previews/ContPixPreview"))
const NookpetPreview = lazy(() => import("./previews/NookpetPreview"))
const FoodieWagonPreview = lazy(() => import("./previews/FoodieWagonPreview").then(m => ({ default: m.FoodieWagonPreview })))
const MinimalAnimatedHeroPreview = lazy(() => import("./previews/MinimalAnimatedHeroPreview").then(m => ({ default: m.MinimalAnimatedHeroPreview })))
const AppPreview = lazy(() => import("./previews/AppPreview").then(m => ({ default: m.AppPreview })))
const FitConnectPreview = lazy(() => import("./previews/FitConnectPreview").then(m => ({ default: m.FitConnectPreview })))
const SportConnectProPreview = lazy(() => import("./previews/SportConnectProPreview").then(m => ({ default: m.SportConnectProPreview })))
const DashboardPreview = lazy(() => import("./previews/DashboardPreview").then(m => ({ default: m.DashboardPreview })))
const DesignShowcasePreview = lazy(() => import("./previews/DesignShowcasePreview").then(m => ({ default: m.DesignShowcasePreview })))

// Verticals 03–08 custom previews
const NookleadCRMPreview = lazy(() => import("./previews/NookleadCRMPreview"))
const MetricFlowPreview = lazy(() => import("./previews/MetricFlowPreview"))
const EmplyPreview = lazy(() => import("./previews/EmplyPreview"))
const PayGuardPreview = lazy(() => import("./previews/PayGuardPreview"))
const VaultAPIPreview = lazy(() => import("./previews/VaultAPIPreview"))
const HealthBridgePreview = lazy(() => import("./previews/HealthBridgePreview"))
const EduFlowPreview = lazy(() => import("./previews/EduFlowPreview"))
const SmartDeskPreview = lazy(() => import("./previews/SmartDeskPreview"))
const InsightAIPreview = lazy(() => import("./previews/InsightAIPreview"))
const IACorporativaPreview = lazy(() => import("./previews/IACorporativaPreview"))
const GaleriaTelasPreview = lazy(() => import("./previews/GaleriaTelasPreview"))



interface Props {
  caseType: string;   // "site" | "app" | "saas" | "baas" | "seguranca" | "design" | "ai" | "erp"
  variant: number;    // 0 ou 1
}

/* Cada preview e um chunk: so baixa o que o visitante abre */
export function CasePreviewRenderer(props: Props) {
  return (
    <Suspense fallback={<div style={{ minHeight: 240 }} aria-busy="true" />}>
      <Preview {...props} />
    </Suspense>
  );
}

function Preview({ caseType, variant }: Props) {
  const cases = CASE_PREVIEWS[caseType];
  if (!cases) return null;

  const data = cases[variant] ?? cases[0];

  // Sites (01) — Case 1 Brillance (GitHub case1_landingpage) + Foodie + Minimal
  const galeria = GALERIAS[data.id];
  if (galeria) return <GaleriaTelasPreview key={data.id} {...galeria} />;
  if (data.id === "site-foodie") return <FoodieWagonPreview />;
  if (data.id === "site-minimal-hero") return <MinimalAnimatedHeroPreview />;
  if (data.id === "site-nooklead") return <NookLeadPreview />;
  if (data.id === "site-latem") return <LatEmPreview />;
  if (data.id === "site-contpix") return <ContPixPreview />;

  // Apps (02)
  if (data.id === "app-fitconnect") return <FitConnectPreview />;
  if (data.id === "app-sportconnect") return <SportConnectProPreview />;

  // SaaS (03)
  if (data.id === "saas-nooklead-crm") return <NookleadCRMPreview />;
  if (data.id === "saas-nookpet") return <NookpetPreview />;
  if (data.id === "saas-b") return <MetricFlowPreview />;
  if (data.id === "saas-e") return <SmartDeskPreview />;

  // BaaS (04)
  if (data.id === "baas-emply") return <EmplyPreview />;
  if (data.id === "baas-a") return <PayGuardPreview />;
  if (data.id === "baas-b") return <VaultAPIPreview />;

  // E-commerce (06)

  // Design / UI-UX (old 06 — kept for reference)
  if (data.id === "design-a") return <HealthBridgePreview />;
  if (data.id === "design-b") return <EduFlowPreview />;

  // IA (08)
  if (data.id === "ai-a") return <SmartDeskPreview />;
  if (data.id === "ai-b") return <InsightAIPreview />;
  if (data.id === "ai-corporativa") return <IACorporativaPreview />;

  // Generic fallbacks
  switch (data.template) {
    case "landing":   return <LandingPreview data={data} />;
    case "app":       return <AppPreview data={data} />;
    case "dashboard": return <DashboardPreview data={data} />;
    case "showcase":  return <DesignShowcasePreview data={data} />;
    default:          return <DashboardPreview data={data} />;
  }
}
