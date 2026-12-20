import { WorksGallery } from '../components/cases/WorksGallery'

export function CasesIndex() {
  return (
    <div className="min-h-screen bg-black overflow-x-hidden" data-dark-section>
      {/* Galeria Interativa */}
      <main className="pt-5 sm:pt-7 md:pt-10 pb-20 sm:pb-28 md:pb-36 px-2 sm:px-0">
        <WorksGallery />
      </main>
    </div>
  )
}
