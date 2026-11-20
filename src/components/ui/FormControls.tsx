import type { ChangeEvent } from 'react'
import { FormField } from './FormField'
import { CustomSelect, type CustomSelectOption } from './CustomSelect'
import { NumberStepper } from './NumberStepper'

interface ControlProps {
  id: string
  label: string
  value: string
  error?: string
  onChange: (value: string) => void
}

interface TextFieldProps extends ControlProps {
  maxLength?: number
  placeholder?: string
  multiline?: boolean
  /** `date` ou `time` : sélecteurs natifs (retrait, DLC). */
  type?: 'date' | 'time'
  /** Bornes natives des sélecteurs temporels (ISO). */
  min?: string
}

interface NumberFieldProps extends ControlProps {
  min: number
}

interface SelectFieldProps extends ControlProps {
  options: readonly CustomSelectOption[]
}

/** Style commun des contrôles (`.field input/select/textarea` de la maquette). */
const controlClass = (invalid: boolean): string =>
  [
    'w-full rounded-none border-0 border-b-[1.5px] bg-transparent px-0 py-[0.55rem] text-ink',
    'focus:outline-none focus:border-leaf focus:shadow-[0_2px_0_var(--color-leaf)]',
    invalid ? 'border-warn' : 'border-ink',
  ].join(' ')

/** Champ texte (ou zone de texte si `multiline`) ; `type` pour date/heure. */
export function TextField({
  id,
  label,
  value,
  error,
  onChange,
  maxLength,
  placeholder,
  multiline = false,
  type,
  min,
}: TextFieldProps) {
  return (
    <FormField id={id} label={label} error={error}>
      {(control) => {
        const className = controlClass(control['aria-invalid'])
        const handle = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void =>
          onChange(event.target.value)
        return multiline ? (
          <textarea
            {...control}
            rows={4}
            value={value}
            maxLength={maxLength}
            placeholder={placeholder}
            onChange={handle}
            className={`${className} min-h-[6rem] resize-y`}
          />
        ) : (
          <input
            {...control}
            type={type}
            min={min}
            value={value}
            maxLength={maxLength}
            placeholder={placeholder}
            onChange={handle}
            className={className}
          />
        )
      }}
    </FormField>
  )
}

/** Champ numérique entier avec boutons + / − (flèches natives masquées). */
export function NumberField({ id, label, value, error, onChange, min }: NumberFieldProps) {
  return (
    <FormField id={id} label={label} error={error}>
      {(control) => (
        <NumberStepper {...control} label={label} min={min} value={value} onChange={onChange} />
      )}
    </FormField>
  )
}

/** Sélecteur à options stylisé (flèche du sprite, `.field select`). */
export function SelectField({ id, label, value, error, onChange, options }: SelectFieldProps) {
  return (
    <FormField id={id} label={label} error={error}>
      {(control) => (
        <CustomSelect {...control} value={value} options={options} onChange={onChange} />
      )}
    </FormField>
  )
}
