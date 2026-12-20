export function Container({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`mx-auto w-full max-w-[calc(72rem*var(--k))] px-3 sm:px-6 lg:px-8 ${className}`}>
      {children}
    </div>
  )
}
