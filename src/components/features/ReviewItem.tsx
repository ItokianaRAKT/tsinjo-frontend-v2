import { useState, type FormEvent } from 'react'
import { Icon } from '../ui/Icon'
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
    <li className="panel stack">
      <div className="meta-list">
        <strong>
          {Array.from({ length: review.rating }, (_, index) => (
            <Icon name="star" key={index} />
          ))}
        </strong>
        <span>
          {review.author.fullName} · {formatDateTime(review.createdAt)}
        </span>
        <ReportModal targetType="REVIEW" targetId={review.id} />
      </div>

      {review.comment !== null && <p>{review.comment}</p>}

      <div className="meta-list">
        <button
          type="button"
          disabled={busy || own}
          aria-pressed={review.userVote === true}
          onClick={() => void vote(true)}
          className="button button--outline min-h-[38px] px-4 text-[12px]"
        >
          Utile ({review.helpfulCount})
        </button>
        <button
          type="button"
          disabled={busy || own}
          aria-pressed={review.userVote === false}
          onClick={() => void vote(false)}
          className="button button--outline min-h-[38px] px-4 text-[12px]"
        >
          Pas utile ({review.unhelpfulCount})
        </button>
      </div>

      {review.reply !== null && (
        <p className="notice">
          <b>Réponse du marchand : </b>
          {review.reply.content}
        </p>
      )}

      {canReply && review.reply === null && (
        <>
          {replying ? (
            <form onSubmit={submit} className="stack">
              <textarea
                value={content}
                onChange={(event) => setContent(event.target.value)}
                maxLength={1000}
                rows={3}
                aria-label="Votre réponse"
              />
              <div className="meta-list">
                <button type="submit" disabled={busy} className="button">
                  Publier la réponse <Icon name="arrow" />
                </button>
                <button
                  type="button"
                  onClick={() => setReplying(false)}
                  className="all-link"
                >
                  Annuler
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setReplying(true)}
              className="all-link p-0"
            >
              Répondre à cet avis <Icon name="arrow" />
            </button>
          )}
        </>
      )}

      {error !== null && (
        <p role="alert" className="publish-error">
          {error}
        </p>
      )}
    </li>
  )
}
