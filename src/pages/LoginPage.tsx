import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AuthShell } from '../components/features/auth/AuthShell'
import { TextField } from '../components/ui/FormControls'
import { authErrorMessage } from '../lib/authErrors'
import { mapIssues, type ZodIssue } from '../lib/zodIssues'
import { LoginPayloadSchema } from '../schemas/auth.schema'
import { useAuthStore } from '../store/useAuthStore'

type Field = 'identifier' | 'password'
const FIELD_NAMES: readonly Field[] = ['identifier', 'password']

const fieldOf = (issue: ZodIssue): Field =>
  FIELD_NAMES.find((name) => name === issue.path[0]) ?? 'identifier'

const SUBMIT_CLASS =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-ink px-6 py-3.5 font-semibold text-paper transition-colors hover:bg-leaf disabled:opacity-60'

/** Route `/login` : connexion réelle (`POST /auth/login` + `GET /users/me`). */
export function LoginPage() {
  const login = useAuthStore((state) => state.login)
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const verified = params.get('verified') === '1'

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [failure, setFailure] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    const parsed = LoginPayloadSchema.safeParse({ identifier, password })
    if (!parsed.success) {
      setErrors(mapIssues(parsed.error, fieldOf))
      return
    }

    setErrors({})
    setFailure(null)
    setPending(true)
    try {
      await login(parsed.data)
      navigate('/profile')
    } catch (cause) {
      setFailure(authErrorMessage(cause))
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Connexion"
      title="Bon retour sur Tsinjo"
      description="Connectez-vous avec votre numéro de téléphone ou votre e-mail."
    >
      {verified && (
        <p role="status" className="rounded-[0.6rem] bg-paper-2 px-4 py-3 font-semibold">
          Numéro vérifié. Vous pouvez maintenant vous connecter.
        </p>
      )}

      <form noValidate onSubmit={handleSubmit} className="grid">
        {failure !== null && (
          <p role="alert" className="mb-5 rounded-[0.6rem] bg-warn/10 px-4 py-3 text-warn">
            {failure}
          </p>
        )}

        <TextField
          id="login-identifier"
          label="Téléphone ou e-mail"
          value={identifier}
          error={errors.identifier}
          autoComplete="username"
          onChange={setIdentifier}
        />
        <TextField
          id="login-password"
          label="Mot de passe"
          type="password"
          value={password}
          error={errors.password}
          autoComplete="current-password"
          onChange={setPassword}
        />

        <button type="submit" className={SUBMIT_CLASS} disabled={pending}>
          {pending ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>

      <p className="text-ink-2">
        Pas encore de compte ?{' '}
        <Link to="/register" className="font-semibold text-leaf">
          Créer un compte
        </Link>
      </p>
    </AuthShell>
  )
}
