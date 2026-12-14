import type { ReactNode } from 'react'

/** Contrôles DOM transmis au rendu du champ (id partagé + accessibilité). */
interface FieldControl {
  id: string
  'aria-invalid': boolean
  'aria-describedby': string | undefined
  /** Nom accessible = le seul libellé (un bouton intégré au champ n'y est pas mêlé). */
  'aria-labelledby': string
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
      <span id={`${id}-label`}>{label}</span>
      {children({
        id,
        'aria-invalid': invalid,
        'aria-describedby': invalid ? errorId : undefined,
        'aria-labelledby': `${id}-label`,
      })}
      {invalid && (
        <p id={errorId} role="alert" className="publish-error">
          {error}
        </p>
      )}
    </label>
  )
}
