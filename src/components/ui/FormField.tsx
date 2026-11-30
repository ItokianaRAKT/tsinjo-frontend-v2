import type { ReactNode } from 'react'

/** Contrôles DOM transmis au rendu du champ (id partagé + accessibilité). */
interface FieldControl {
  id: string
  'aria-invalid': boolean
  'aria-describedby': string | undefined
}

interface FormFieldProps {
  id: string
  label: string
  /** Message d’erreur (issue Zod) affiché sous le contrôle. */
  error?: string
  children: (control: FieldControl) => ReactNode
}

/** Champ de formulaire Make : libellé, contrôle et erreur reliée par `aria-describedby`. */
export function FormField({ id, label, error, children }: FormFieldProps) {
  const invalid = error !== undefined
  const errorId = `${id}-error`

  return (
    <label className="form-field" htmlFor={id}>
      <span>{label}</span>
      {children({
        id,
        'aria-invalid': invalid,
        'aria-describedby': invalid ? errorId : undefined,
      })}
      {invalid && (
        <p id={errorId} role="alert" className="publish-error">
          {error}
        </p>
      )}
    </label>
  )
}
