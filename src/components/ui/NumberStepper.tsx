import { Icon } from './Icon'

interface NumberStepperProps {
  id: string
  'aria-invalid': boolean
  'aria-describedby': string | undefined
  value: string
  min: number
  /** Libellé du champ, repris dans les libellés des boutons + / −. */
  label: string
  onChange: (value: string) => void
}

const stepButtonClass =
  'grid h-[2.3rem] w-[2.3rem] flex-none cursor-pointer place-items-center rounded-full border-[1.5px] border-ink bg-transparent hover:bg-ink hover:text-paper disabled:cursor-not-allowed disabled:opacity-40'

/**
 * Champ numérique avec boutons « − / + » : les flèches natives du navigateur
 * sont masquées (`appearance-textfield` + `::-webkit-inner-spin-button`).
 */
export function NumberStepper({
  id,
  value,
  min,
  label,
  onChange,
  'aria-invalid': invalid,
  'aria-describedby': describedBy,
}: NumberStepperProps) {
  const current = Number.parseInt(value, 10)
  const empty = Number.isNaN(current)
  const step = (next: number): void => onChange(String(next))

  return (
    <div
      className={[
        'flex items-center gap-2 rounded-none border-0 border-b-[1.5px] px-0',
        'focus-within:border-leaf focus-within:shadow-[0_2px_0_var(--color-leaf)]',
        invalid ? 'border-warn' : 'border-ink',
      ].join(' ')}
    >
      <input
        id={id}
        type="number"
        min={min}
        inputMode="numeric"
        value={value}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.value)}
        className={[
          'min-w-0 flex-1 border-0 bg-transparent py-[0.55rem] text-ink focus:outline-none',
          '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
        ].join(' ')}
      />
      <button
        type="button"
        aria-label={`Diminuer ${label}`}
        disabled={!empty && current <= min}
        onClick={() => step(empty ? min : Math.max(min, current - 1))}
        className={stepButtonClass}
      >
        <Icon name="minus" />
      </button>
      <button
        type="button"
        aria-label={`Augmenter ${label}`}
        onClick={() => step(empty ? min : current + 1)}
        className={stepButtonClass}
      >
        <Icon name="plus" />
      </button>
    </div>
  )
}
