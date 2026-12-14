import type { ReactNode } from 'react'
import { Icon } from './Icon'

export type BadgeTone = 'accent' | 'neutral' | 'success' | 'warning' | 'info' | 'danger'

/** Icône menée par ton : la forme double la couleur (jamais de statut couleur seule). */
const TONE_ICON: Record<BadgeTone, 'check' | 'clock' | 'bell' | 'x' | 'tag'> = {
  accent: 'tag',
  neutral: 'x',
  success: 'check',
  warning: 'bell',
  info: 'bell',
  danger: 'x',
}

interface BadgeProps {
  children: ReactNode
  tone?: BadgeTone
  className?: string
}

/** Pastille de statut : remise, disponibilité, état de réservation… */
export function Badge({ children, tone = 'accent', className = '' }: BadgeProps) {
  return (
    <span className={['badge', `badge--${tone}`, className].filter((p) => p !== '').join(' ')}>
      <Icon name={TONE_ICON[tone]} />
      {children}
    </span>
  )
}
