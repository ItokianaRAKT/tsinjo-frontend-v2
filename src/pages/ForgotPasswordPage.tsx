import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthShell } from '../components/features/auth/AuthShell'
import { TextField } from '../components/ui/FormControls'

/** Interface de récupération : aucun envoi tant que l'endpoint n'existe pas. */
export function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <AuthShell
      eyebrow="Récupération"
      title="Mot de passe oublié ?"
      description="Saisissez votre e-mail ou votre numéro de téléphone pour réinitialiser votre mot de passe."
    >
      <form noValidate onSubmit={handleSubmit} className="grid">
        <TextField
          id="recovery-identifier"
          label="E-mail ou numéro de téléphone"
          placeholder="ex. 03x xx xx xx"
          value={identifier}
          onChange={setIdentifier}
        />
        <button type="submit" className="button">
          Envoyer le lien
        </button>
      </form>

      {submitted && (
        <p role="status" className="notice mt-4">
          Si un compte correspond, un lien vous sera envoyé par e-mail ou par SMS.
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
