import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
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

const FIELD =
  'w-full rounded-xl border-0 bg-paper-2 px-4 py-3 text-ink shadow-[inset_0_0_0_1.5px_var(--color-line)]'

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
        className="cursor-pointer border-0 bg-transparent p-0 text-xs text-ink-2 underline underline-offset-2 disabled:opacity-50"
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
        className="fixed inset-0 m-auto max-h-[90dvh] w-[min(30rem,92vw)] overflow-y-auto rounded-[2rem_0.6rem_2rem_0.6rem] border-0 bg-paper p-6 text-ink"
      >
        <h2 id={titleId} className="text-h3">
          Signaler ce contenu
        </h2>
        <form onSubmit={submit} className="mt-4 grid gap-3">
          <label className="grid gap-1 text-sm font-semibold">
            Motif
            <select
              value={reason}
              onChange={(event) => setReason(event.target.value as ReportReason)}
              className={FIELD}
            >
              {REPORT_REASON_VALUES.map((value) => (
                <option key={value} value={value}>
                  {REPORT_REASON_LABELS[value]}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            Détails (facultatif)
            <textarea
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              maxLength={2000}
              rows={4}
              className={FIELD}
            />
          </label>
          {error !== null && (
            <p role="alert" className="text-sm font-semibold text-warn">
              {error}
            </p>
          )}
          {done && (
            <p role="status" className="text-sm font-semibold text-leaf">
              Signalement envoyé. Merci.
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-full border-0 bg-ink px-5 py-2 text-sm font-semibold text-paper disabled:opacity-60"
            >
              {saving ? 'Envoi…' : 'Envoyer le signalement'}
            </button>
            <button
              type="button"
              onClick={close}
              className="cursor-pointer rounded-full border-0 bg-transparent px-5 py-2 text-sm font-semibold text-ink shadow-[inset_0_0_0_1.5px_var(--color-line)]"
            >
              Fermer
            </button>
          </div>
        </form>
      </dialog>
    </>
  )
}
