import { ApiError } from './apiError'

const SUSPENDED = /^Account suspended until (.+)$/
const BLOCKED = /^Account blocked(?:: (.+))?$/

/**
 * Traduit les messages métier du backend d'authentification en français
 * (compte non vérifié, suspendu avec date de fin, bloqué ou banni).
 */
export function authErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return error instanceof TypeError
      ? 'Serveur injoignable. Vérifiez que l’API Tsinjo est démarrée.'
      : 'Une erreur inattendue est survenue.'
  }

  const { message } = error
  if (message === 'Invalid credentials') {
    return 'Téléphone/e-mail ou mot de passe incorrect.'
  }
  if (message === 'Phone number not verified') {
    return 'Numéro non vérifié : confirmez le code reçu par SMS avant de vous connecter.'
  }
  if (message === 'Phone number or email already registered') {
    return 'Ce numéro ou cet e-mail est déjà inscrit.'
  }
  if (message === 'Account permanently banned') {
    return 'Ce compte est banni définitivement.'
  }

  const suspended = SUSPENDED.exec(message)
  if (suspended !== null) {
    const until = new Date(suspended[1])
    const label = Number.isNaN(until.getTime()) ? '' : ` jusqu’au ${until.toLocaleString('fr-FR')}`
    return `Compte suspendu temporairement${label}.`
  }

  const blocked = BLOCKED.exec(message)
  if (blocked !== null) {
    return `Compte bloqué${blocked[1] ? ` : ${blocked[1]}` : ''}.`
  }

  return message
}
