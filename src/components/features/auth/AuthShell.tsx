import type { ReactNode } from 'react'

interface AuthShellProps {
  eyebrow: string
  title: string
  description: string
  children: ReactNode
}

/** Gabarit commun des écrans d'authentification, dans le style Make. */
export function AuthShell({ eyebrow, title, description, children }: AuthShellProps) {
  return (
    <section className="section frame">
      <div className="auth-card">
        <header className="grid gap-3">
          <p className="badge badge--blush">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="text-[15px] font-medium text-ink-2">{description}</p>
        </header>
        <div className="panel">{children}</div>
      </div>
    </section>
  )
}
