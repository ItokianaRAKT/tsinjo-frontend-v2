import type { ReactNode } from 'react'

export type BadgeTone = 'accent' | 'neutral' | 'success' | 'warning' | 'danger'

interface BadgeProps {
  children: ReactNode
  tone?: BadgeTone
  className?: string
}

/** Pastille de statut : remise, disponibilité, état de réservation… */
export function Badge({ children, tone = 'accent', className = '' }: BadgeProps) {
  return (
    <span className={['badge', `badge--${tone}`, className].filter((p) => p !== '').join(' ')}>
      {children}
    </span>
  )
}
