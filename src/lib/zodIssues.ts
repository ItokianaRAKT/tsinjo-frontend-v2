import type { z } from 'zod'

export type ZodIssue = z.ZodError['issues'][number]

/** Traduit une issue Zod en message français lisible (sinon le message brut). */
export function issueMessage(issue: ZodIssue): string {
  switch (issue.code) {
    case 'too_small':
      if (issue.origin === 'string') return `${issue.minimum} caractères minimum.`
      if (issue.origin === 'number') {
        return issue.inclusive
          ? `Au moins ${issue.minimum}.`
          : `Doit être supérieur à ${issue.minimum}.`
      }
      return issue.message
    case 'too_big':
      if (issue.origin === 'string') return `${issue.maximum} caractères maximum.`
      if (issue.origin === 'number') return `Au plus ${issue.maximum}.`
      return issue.message
    case 'invalid_value':
      return 'Choisissez une option dans la liste.'
    case 'invalid_type':
      return issue.expected === 'number' ? 'Saisissez un nombre valide.' : 'Ce champ est requis.'
    default:
      return issue.message
  }
}

/**
 * Regroupe les issues Zod par champ (la première issue d'un champ gagne) ;
 * `fieldOf` associe une issue à la clé de champ qu'elle vise.
 */
export function mapIssues<I extends string>(
  error: z.ZodError,
  fieldOf: (issue: ZodIssue) => I,
): Partial<Record<I, string>> {
  const errors: Partial<Record<I, string>> = {}
  for (const issue of error.issues) {
    const key = fieldOf(issue)
    if (errors[key] === undefined) errors[key] = issueMessage(issue)
  }
  return errors
}
