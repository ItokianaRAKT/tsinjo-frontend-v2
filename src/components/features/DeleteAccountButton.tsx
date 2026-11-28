import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiError } from '../../lib/apiError'
import { deleteAccount } from '../../services/users.service'

const CONFIRMATION =
  'Supprimer définitivement votre compte ? Votre numéro de téléphone sera mis en quarantaine pendant 60 jours et ne pourra pas servir à créer un nouveau compte avant la fin de ce délai. Cette action est irréversible.'

/** Suppression du compte après confirmation explicite (quarantaine 60 jours). */
export function DeleteAccountButton() {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async (): Promise<void> => {
    if (!window.confirm(CONFIRMATION)) return
    setDeleting(true)
    setError(null)
    try {
      await deleteAccount()
      navigate('/login')
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Suppression impossible.')
      setDeleting(false)
    }
  }

  return (
    <section className="stack">
      <h3>Supprimer mon compte</h3>
      <p className="meta-list">
        Le compte est désactivé immédiatement et le numéro reste bloqué 60 jours.
      </p>
      <button
        type="button"
        disabled={deleting}
        onClick={handleDelete}
        className="button button--danger justify-self-start"
      >
        {deleting ? 'Suppression…' : 'Supprimer mon compte'}
      </button>
      {error !== null && <p role="alert" className="publish-error">{error}</p>}
    </section>
  )
}
