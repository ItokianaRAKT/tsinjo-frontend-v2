import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Icon } from '../ui/Icon'
import { issueMessage } from '../../lib/zodIssues'
import {
  CreateReportPayloadSchema,
  REPORT_REASON_LABELS,
  REPORT_REASON_VALUES,
  type ReportReason,
  type ReportTargetType,
} from '../../schemas/report.schema'
import { createReport } from '../../services/reports.service'

interface ReportModalProps {
  targetType: ReportTargetType
  /** `USER` : id du compte ; `MERCHANT` n'existe pas, on signale le propriétaire. */
  targetId: string | null
}

/** Bouton discret + modale de signalement (offre, avis ou profil). */
export function ReportModal({ targetType, targetId }: ReportModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [reason, setReason] = useState<ReportReason>('OTHER')
  const [details, setDetails] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    return () => {
      if (dialog?.open === true) dialog.close()
    }
  }, [])

  const close = (): void => dialogRef.current?.close()

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    if (targetId === null) return
    const parsed = CreateReportPayloadSchema.safeParse({
      targetType,
      targetId,
      reason,
      details: details.trim() === '' ? undefined : details.trim(),
    })
    if (!parsed.success) {
      const first = parsed.error.issues[0]
      setError(first === undefined ? 'Signalement invalide.' : issueMessage(first))
      return
    }
    setSaving(true)
    setError(null)
    try {
      await createReport(parsed.data)
      setDone(true)
      setDetails('')
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : 'Signalement impossible.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <button
        type="button"
        disabled={targetId === null}
        onClick={() => dialogRef.current?.showModal()}
        title={targetId === null ? 'Identifiant du profil indisponible.' : undefined}
        className="button button--outline min-h-[38px] px-4 text-[12px]"
      >
        Signaler
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onCancel={(event) => {
          event.preventDefault()
          close()
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) close()
        }}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[min(30rem,92vw)] overflow-y-auto rounded-[2rem_0.6rem_2rem_0.6rem] border-0 bg-paper p-7 text-ink"
      >
        <h2 id={titleId}>Signaler ce contenu</h2>
        <form onSubmit={submit} className="stack">
          <label className="form-field">
            <span>Motif</span>
            <span className="input-shell">
              <select
                value={reason}
                onChange={(event) => setReason(event.target.value as ReportReason)}
              >
                {REPORT_REASON_VALUES.map((value) => (
                  <option key={value} value={value}>
                    {REPORT_REASON_LABELS[value]}
                  </option>
                ))}
              </select>
            </span>
          </label>
          <label className="form-field">
            <span>Détails (facultatif)</span>
            <textarea
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              maxLength={2000}
              rows={4}
            />
          </label>
          {error !== null && <p role="alert" className="publish-error">{error}</p>}
          {done && <p role="status" className="notice">Signalement envoyé. Merci.</p>}
          <div className="meta-list">
            <button type="submit" disabled={saving} className="button">
              {saving ? (
                'Envoi…'
              ) : (
                <>Envoyer le signalement <Icon name="arrow" /></>
              )}
            </button>
            <button type="button" onClick={close} className="button button--outline">
              Fermer
            </button>
          </div>
        </form>
      </dialog>
    </>
  )
}
