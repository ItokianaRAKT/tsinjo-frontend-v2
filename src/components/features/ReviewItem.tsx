import { useState, type FormEvent } from 'react'
import { formatDateTime } from '../../lib/format'
import type { ReviewItem } from '../../schemas/review.schema'
import { ReportModal } from './ReportModal'

interface ReviewItemProps {
  review: ReviewItem
  currentUserId: string | null
  canReply: boolean
  onVote: (id: string, isHelpful: boolean) => Promise<void>
  onReply: (id: string, content: string) => Promise<void>
}

const ACTION =
  'cursor-pointer rounded-full border-0 bg-transparent px-3 py-1 text-xs shadow-[inset_0_0_0_1.5px_var(--color-line)] disabled:opacity-50'
const FIELD =
  'w-full rounded-xl border-0 bg-paper px-4 py-2 text-sm text-ink shadow-[inset_0_0_0_1.5px_var(--color-line)]'

/** Un avis vérifié, sa réponse marchand unique et ses votes utiles / non utiles. */
export function ReviewItem({
  review,
  currentUserId,
  canReply,
  onVote,
  onReply,
}: ReviewItemProps) {
  const [replying, setReplying] = useState(false)
  const [content, setContent] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const own = currentUserId === review.author.id

  const vote = async (isHelpful: boolean): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      await onVote(review.id, isHelpful)
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : 'Vote impossible.')
    } finally {
      setBusy(false)
    }
  }

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await onReply(review.id, content)
      setReplying(false)
      setContent('')
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : 'Réponse impossible.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <li className="grid gap-2 rounded-2xl bg-paper-2 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold">
          {'★'.repeat(review.rating)}
          <span className="ml-2 text-sm font-normal text-ink-2">
            {review.author.fullName} · {formatDateTime(review.createdAt)}
          </span>
        </p>
        <ReportModal targetType="REVIEW" targetId={review.id} />
      </div>

      {review.comment !== null && <p className="text-sm">{review.comment}</p>}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy || own}
          aria-pressed={review.userVote === true}
          onClick={() => void vote(true)}
          className={ACTION}
        >
          Utile ({review.helpfulCount})
        </button>
        <button
          type="button"
          disabled={busy || own}
          aria-pressed={review.userVote === false}
          onClick={() => void vote(false)}
          className={ACTION}
        >
          Pas utile ({review.unhelpfulCount})
        </button>
      </div>

      {review.reply !== null && (
        <p className="rounded-xl bg-paper p-4 text-sm">
          <b>Réponse du marchand : </b>
          {review.reply.content}
        </p>
      )}

      {canReply && review.reply === null && (
        <>
          {replying ? (
            <form onSubmit={submit} className="grid gap-2">
              <textarea
                value={content}
                onChange={(event) => setContent(event.target.value)}
                maxLength={1000}
                rows={3}
                aria-label="Votre réponse"
                className={FIELD}
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="cursor-pointer rounded-full border-0 bg-ink px-4 py-2 text-sm font-semibold text-paper disabled:opacity-60"
                >
                  Publier la réponse
                </button>
                <button
                  type="button"
                  onClick={() => setReplying(false)}
                  className="cursor-pointer border-0 bg-transparent px-4 text-sm underline"
                >
                  Annuler
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setReplying(true)}
              className="cursor-pointer justify-self-start border-0 bg-transparent p-0 text-sm font-semibold text-leaf underline"
            >
              Répondre à cet avis
            </button>
          )}
        </>
      )}

      {error !== null && (
        <p role="alert" className="text-sm font-semibold text-warn">
          {error}
        </p>
      )}
    </li>
  )
}
