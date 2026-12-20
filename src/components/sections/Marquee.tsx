import { StackMarquee } from '@/components/ui/StackMarquee'

export function Marquee() {
  return (
    <section className="py-8 sm:py-10 border-y border-heavy/10 overflow-hidden">
      <StackMarquee variant="light" />
    </section>
  )
}
