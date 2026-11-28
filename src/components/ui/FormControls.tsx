import { FormField } from './FormField'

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
  /** `email`/`password` pour les formulaires d'authentification. */
  type?: 'email' | 'password' | 'datetime-local'
  autoComplete?: string
}

interface NumberFieldProps extends ControlProps {
  min: number
}

interface SelectOption {
  value: string
  label: string
}

interface SelectFieldProps extends ControlProps {
  options: readonly SelectOption[]
}

/** Champ texte (ou zone de texte si `multiline`) avec compteur de caractères. */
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
  autoComplete,
}: TextFieldProps) {
  return (
    <FormField id={id} label={label} error={error}>
      {(control) =>
        multiline ? (
          <textarea
            {...control}
            rows={4}
            value={value}
            maxLength={maxLength}
            placeholder={placeholder}
            onChange={(event) => onChange(event.target.value)}
          />
        ) : (
          <div className="input-shell">
            <input
              {...control}
              type={type}
              value={value}
              maxLength={maxLength}
              placeholder={placeholder}
              autoComplete={autoComplete}
              onChange={(event) => onChange(event.target.value)}
            />
          </div>
        )
      }
    </FormField>
  )
}

/** Champ numérique entier (`type="number"`), rejeté par Zod si vide ou invalide. */
export function NumberField({ id, label, value, error, onChange, min }: NumberFieldProps) {
  return (
    <FormField id={id} label={label} error={error}>
      {(control) => (
        <div className="input-shell">
          <input
            {...control}
            type="number"
            min={min}
            inputMode="numeric"
            value={value}
            onChange={(event) => onChange(event.target.value)}
          />
        </div>
      )}
    </FormField>
  )
}

/** Sélecteur à options. */
export function SelectField({ id, label, value, error, onChange, options }: SelectFieldProps) {
  return (
    <FormField id={id} label={label} error={error}>
      {(control) => (
        <div className="input-shell">
          <select {...control} value={value} onChange={(event) => onChange(event.target.value)}>
            <option value="">Choisir…</option>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      )}
    </FormField>
  )
}
