import type { ReactNode } from 'react'

export interface TabItem {
  id: string
  label: ReactNode
  /** Compteur optionnel affiché après le libellé (onglets « Mes offres »). */
  count?: number
}

interface TabsProps {
  tabs: TabItem[]
  value: string
  onChange: (id: string) => void
  ariaLabel: string
  className?: string
}

/**
 * Groupe d'onglets segmenté (pilules) : le fond sombre marque l'onglet
 * actif, comme dans les références « Mes offres ».
 */
export function Tabs({ tabs, value, onChange, ariaLabel, className = '' }: TabsProps) {
  return (
    <div role="tablist" aria-label={ariaLabel} className={['tabs', className].join(' ').trim()}>
      {tabs.map((tab) => {
        const active = tab.id === value
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            className={active ? 'tab tab--active' : 'tab'}
            onClick={() => onChange(tab.id)}
          >
            <span>{tab.label}</span>
            {tab.count !== undefined && <span className="tab-count">{tab.count}</span>}
          </button>
        )
      })}
    </div>
  )
}
