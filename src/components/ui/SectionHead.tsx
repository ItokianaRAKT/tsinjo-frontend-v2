import type { ReactNode } from 'react'

interface SectionHeadProps {
  /** Sur-titre en capitales espacées, précédé d'un filet. */
  eyebrow?: string
  title: ReactNode
  description?: string
  /** Action alignée à droite (lien, bouton, tri…). */
  action?: ReactNode
  className?: string
}

/** En-tête de section canonique : éyebrow + titre serif + action. */
export function SectionHead({
  eyebrow,
  title,
  description,
  action,
  className = '',
}: SectionHeadProps) {
  return (
    <div className={['section-head', className].filter((p) => p !== '').join(' ')}>
      <div className="section-head-copy">
        {eyebrow !== undefined && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {description !== undefined && <p>{description}</p>}
      </div>
      {action !== undefined && <div className="section-head-action">{action}</div>}
    </div>
  )
}
