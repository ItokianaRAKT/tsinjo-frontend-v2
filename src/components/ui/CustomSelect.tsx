import { Icon } from './Icon'

export interface CustomSelectOption {
  value: string
  label: string
}

interface CustomSelectProps {
  id: string
  'aria-invalid': boolean
  'aria-describedby': string | undefined
  value: string
  options: readonly CustomSelectOption[]
  onChange: (value: string) => void
  /** Option vide affichée tant qu’aucun choix n’est fait. */
  placeholder?: string
}

/**
 * Menu dépliant stylisé du design system : `appearance-none`, flèche issue du
 * sprite `Icon` (« chev ») et états hover/focus repris des champs `.field`.
 */
export function CustomSelect({
  id,
  value,
  options,
  onChange,
  placeholder = 'Choisir…',
  'aria-invalid': invalid,
  'aria-describedby': describedBy,
}: CustomSelectProps) {
  const border = invalid ? 'border-warn' : 'border-ink'
  return (
    <div className="relative">
      <select
        id={id}
        value={value}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.value)}
        className={[
          'w-full cursor-pointer appearance-none rounded-none border-0 border-b-[1.5px] bg-transparent py-[0.55rem] pr-8 pl-0 text-ink',
          'hover:border-ink-2 focus:outline-none focus:border-leaf focus:shadow-[0_2px_0_var(--color-leaf)]',
          border,
        ].join(' ')}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <Icon
        name="chev"
        className="pointer-events-none absolute top-1/2 right-1 -translate-y-1/2 text-ink-2"
      />
    </div>
  )
}
