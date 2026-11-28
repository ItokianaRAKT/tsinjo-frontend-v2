import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AuthShell } from '../components/features/auth/AuthShell'
import { TextField } from '../components/ui/FormControls'
import { authErrorMessage } from '../lib/authErrors'
import { issueMessage } from '../lib/zodIssues'
import { VerifyPhonePayloadSchema } from '../schemas/auth.schema'
import { useAuthStore } from '../store/useAuthStore'

const SUBMIT_CLASS =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-ink px-6 py-3.5 font-semibold text-paper transition-colors hover:bg-leaf disabled:opacity-60'

/**
 * Route `/verify-phone` : instructions d'envoi SMS et, en dev uniquement,
 * simulation du webhook fournisseur (`POST /auth/verify-phone-webhook`).
 */
export function VerifyPhonePage() {
  const verifyPhone = useAuthStore((state) => state.verifyPhone)
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const phone = params.get('phone') ?? ''

  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState<string | undefined>(undefined)
  const [failure, setFailure] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const canSimulate = import.meta.env.DEV && Boolean(import.meta.env.VITE_SMS_WEBHOOK_SECRET)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    const parsed = VerifyPhonePayloadSchema.safeParse({ phone, code })
    if (!parsed.success) {
      const codeIssue = parsed.error.issues.find((issue) => issue.path[0] === 'code')
      setCodeError(codeIssue ? issueMessage(codeIssue) : undefined)
      return
    }

    setCodeError(undefined)
    setFailure(null)
    setPending(true)
    try {
      await verifyPhone(parsed.data)
      navigate('/login?verified=1')
    } catch (cause) {
      setFailure(authErrorMessage(cause))
    } finally {
      setPending(false)
    }
  }

  if (phone === '') {
    return (
      <AuthShell
        eyebrow="Vérification"
        title="Aucun numéro à vérifier"
        description="Inscrivez-vous d'abord pour recevoir un code par SMS."
      >
        <Link to="/register" className="font-semibold text-leaf">
          Créer un compte
        </Link>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      eyebrow="Vérification"
      title="Vérifiez votre téléphone"
      description={`Un code à 6 caractères a été envoyé par SMS au ${phone}. Il expire au bout de 10 minutes.`}
    >
      {canSimulate ? (
        <form noValidate onSubmit={handleSubmit} className="grid">
          {failure !== null && (
            <p role="alert" className="mb-5 rounded-[0.6rem] bg-warn/10 px-4 py-3 text-warn">
              {failure}
            </p>
          )}

          <TextField
            id="verify-code"
            label="Code reçu par SMS"
            value={code}
            error={codeError}
            maxLength={6}
            placeholder="A1B2C3"
            autoComplete="one-time-code"
            onChange={setCode}
          />

          <button type="submit" className={SUBMIT_CLASS} disabled={pending}>
            {pending ? 'Vérification…' : 'Simuler la vérification SMS'}
          </button>

          <p className="mt-5 text-[0.85rem] text-ink-2">
            Mode dev : le backend ne renvoie pas le code, lisez-le dans la table
            <code className="mx-1">PhoneVerification</code> ou renseignez
            <code className="mx-1">VITE_SMS_WEBHOOK_SECRET</code> dans <code>.env</code>.
          </p>
        </form>
      ) : (
        <p className="text-ink-2">
          La vérification est confirmée automatiquement par le fournisseur SMS. Une fois le SMS
          reçu,{' '}
          <Link to="/login" className="font-semibold text-leaf">
            connectez-vous
          </Link>
          .
        </p>
      )}
    </AuthShell>
  )
}
