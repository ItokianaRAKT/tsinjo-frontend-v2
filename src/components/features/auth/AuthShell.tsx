import type { ReactNode } from 'react'

interface AuthShellProps {
  eyebrow: string
  title: string
  description: string
  children: ReactNode
}

/** Gabarit commun des écrans d'authentification (largeur de lecture mobile-first). */
export function AuthShell({ eyebrow, title, description, children }: AuthShellProps) {
  return (
    <section className="px-pad py-14">
      <div className="mx-auto grid w-full max-w-md gap-8">
        <header>
          <p className="text-[0.82rem] font-semibold uppercase tracking-[0.08em] text-leaf">
            {eyebrow}
          </p>
          <h1 className="mt-3 text-[clamp(2.2rem,6vw,3.2rem)]">{title}</h1>
          <p className="mt-4 text-ink-2">{description}</p>
        </header>
        {children}
      </div>
    </section>
  )
}
