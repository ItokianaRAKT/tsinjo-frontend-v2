import { useState } from 'react'
import { FormField } from './FormField'
import { Icon, type IconName } from './Icon'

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
  /** Icône décorative en tête de champ. */
  icon?: IconName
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
  icon,
}: TextFieldProps) {
  const [revealed, setRevealed] = useState(false)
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
            {icon !== undefined && <Icon name={icon} />}
            <input
              {...control}
              type={type === 'password' && revealed ? 'text' : type}
              value={value}
              maxLength={maxLength}
              placeholder={placeholder}
              autoComplete={autoComplete}
              onChange={(event) => onChange(event.target.value)}
            />
            {type === 'password' && (
              <button
                type="button"
                className="input-reveal"
                aria-pressed={revealed}
                aria-label={revealed ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                onClick={() => setRevealed((value) => !value)}
              >
                <Icon name={revealed ? 'unlock' : 'lock'} />
              </button>
            )}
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
