import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthShell } from '../components/features/auth/AuthShell'
import { SelectField, TextField } from '../components/ui/FormControls'
import { authErrorMessage } from '../lib/authErrors'
import { mapIssues, type ZodIssue } from '../lib/zodIssues'
import { RegisterPayloadSchema } from '../schemas/auth.schema'
import { useAuthStore } from '../store/useAuthStore'

type Field = 'fullName' | 'phone' | 'email' | 'password' | 'role'
const FIELD_NAMES: readonly Field[] = ['fullName', 'phone', 'email', 'password', 'role']

const fieldOf = (issue: ZodIssue): Field =>
  FIELD_NAMES.find((name) => name === issue.path[0]) ?? 'fullName'

const ROLE_OPTIONS = [
  { value: 'USER', label: 'Particulier' },
  { value: 'MERCHANT', label: 'Commerçant' },
]

const SUBMIT_CLASS =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-ink px-6 py-3.5 font-semibold text-paper transition-colors hover:bg-leaf disabled:opacity-60'

/** Route `/register` : `POST /auth/register`, puis vérification du téléphone. */
export function RegisterPage() {
  const register = useAuthStore((state) => state.register)
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'USER' | 'MERCHANT'>('USER')
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [failure, setFailure] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    const trimmedEmail = email.trim()
    const parsed = RegisterPayloadSchema.safeParse({
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: trimmedEmail === '' ? undefined : trimmedEmail,
      password,
      role,
    })
    if (!parsed.success) {
      setErrors(mapIssues(parsed.error, fieldOf))
      return
    }

    setErrors({})
    setFailure(null)
    setPending(true)
    try {
      const user = await register(parsed.data)
      navigate(`/verify-phone?phone=${encodeURIComponent(user.phone)}`)
    } catch (cause) {
      setFailure(authErrorMessage(cause))
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Inscription"
      title="Rejoindre Tsinjo"
      description="Créez votre compte : un code à 6 caractères vous sera envoyé par SMS pour vérifier votre numéro."
    >
      <form noValidate onSubmit={handleSubmit} className="grid">
        {failure !== null && (
          <p role="alert" className="mb-5 rounded-[0.6rem] bg-warn/10 px-4 py-3 text-warn">
            {failure}
          </p>
        )}

        <TextField
          id="register-full-name"
          label="Nom complet"
          value={fullName}
          error={errors.fullName}
          maxLength={100}
          autoComplete="name"
          onChange={setFullName}
        />
        <TextField
          id="register-phone"
          label="Téléphone"
          value={phone}
          error={errors.phone}
          placeholder="+261341234567"
          autoComplete="tel"
          onChange={setPhone}
        />
        <TextField
          id="register-email"
          label="E-mail (facultatif)"
          type="email"
          value={email}
          error={errors.email}
          autoComplete="email"
          onChange={setEmail}
        />
        <TextField
          id="register-password"
          label="Mot de passe"
          type="password"
          value={password}
          error={errors.password}
          autoComplete="new-password"
          onChange={setPassword}
        />
        <SelectField
          id="register-role"
          label="Profil"
          value={role}
          error={errors.role}
          options={ROLE_OPTIONS}
          onChange={(value) => setRole(value === 'MERCHANT' ? 'MERCHANT' : 'USER')}
        />

        <button type="submit" className={SUBMIT_CLASS} disabled={pending}>
          {pending ? 'Création…' : 'Créer mon compte'}
        </button>
      </form>

      <p className="text-ink-2">
        Déjà inscrit ?{' '}
        <Link to="/login" className="font-semibold text-leaf">
          Se connecter
        </Link>
      </p>
    </AuthShell>
  )
}
