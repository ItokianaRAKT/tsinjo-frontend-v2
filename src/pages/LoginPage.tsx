import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AuthShell } from '../components/features/auth/AuthShell'
import { TextField } from '../components/ui/FormControls'
import { Icon } from '../components/ui/Icon'
import { authErrorMessage } from '../lib/authErrors'
import { mapIssues, type ZodIssue } from '../lib/zodIssues'
import { LoginPayloadSchema } from '../schemas/auth.schema'
import { useAuthStore } from '../store/useAuthStore'

type Field = 'identifier' | 'password'
const FIELD_NAMES: readonly Field[] = ['identifier', 'password']

const fieldOf = (issue: ZodIssue): Field =>
  FIELD_NAMES.find((name) => name === issue.path[0]) ?? 'identifier'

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
      title="Se connecter"
      description="Accédez à votre compte Tsinjo avec votre téléphone ou votre e-mail."
    >
      {verified && (
        <p role="status" className="notice">
          Numéro vérifié. Vous pouvez maintenant vous connecter.
        </p>
      )}

      <form noValidate onSubmit={handleSubmit}>
        {failure !== null && (
          <p role="alert" className="notice notice--alert mb-4">
            {failure}
          </p>
        )}

        <TextField
          id="login-identifier"
          label="Téléphone ou e-mail"
          value={identifier}
          error={errors.identifier}
          autoComplete="username"
          icon="mail"
          placeholder="vous@exemple.com ou +261…"
          onChange={setIdentifier}
        />
        <TextField
          id="login-password"
          label="Mot de passe"
          type="password"
          value={password}
          error={errors.password}
          autoComplete="current-password"
          icon="lock"
          placeholder="Votre mot de passe"
          onChange={setPassword}
        />

        <Link to="/forgot-password" className="auth-link auth-forgot">
          Mot de passe oublié ?
        </Link>
        <button type="submit" className="button auth-submit" disabled={pending}>
          <span>{pending ? 'Connexion…' : 'Se connecter'}</span>
          <Icon name="arrow" />
        </button>
      </form>

      <p className="auth-switch">
        Vous n’avez pas de compte ?
        <Link to="/register" className="auth-link">
          Créer un compte
        </Link>
      </p>
    </AuthShell>
  )
}
