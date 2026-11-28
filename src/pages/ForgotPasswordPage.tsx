import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthShell } from '../components/features/auth/AuthShell'
import { TextField } from '../components/ui/FormControls'

/** Interface de récupération : aucun envoi tant que l'endpoint n'existe pas. */
export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <AuthShell
      eyebrow="Récupération"
      title="Mot de passe oublié ?"
      description="Saisissez votre e-mail pour recevoir un lien de réinitialisation."
    >
      <form noValidate onSubmit={handleSubmit} className="grid">
        <TextField
          id="recovery-email"
          label="Adresse e-mail"
          type="email"
          value={email}
          autoComplete="email"
          onChange={setEmail}
        />
        <button type="submit" className="button">
          Envoyer le lien
        </button>
      </form>

      {submitted && (
        <p role="status" className="notice mt-4">
          Si un compte est associé à cette adresse, un lien vous sera envoyé.
        </p>
      )}
      <p className="mt-4 text-ink-2">
        <Link to="/login" className="font-semibold text-leaf">
          Retour à la connexion
        </Link>
      </p>
    </AuthShell>
  )
}
