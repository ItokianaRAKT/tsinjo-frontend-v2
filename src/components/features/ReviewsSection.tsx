import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { ReviewList, ReviewTargetType } from '../../schemas/review.schema'
import {
  getMerchantReviews,
  getOfferReviews,
  replyToReview,
  voteReview,
} from '../../services/reviews.service'
import { useAuthStore } from '../../store/useAuthStore'
import { ReviewForm } from './ReviewForm'
import { ReviewItem } from './ReviewItem'

interface ReviewsSectionProps {
  targetType: ReviewTargetType
  targetId: string
  /** Le marchand propriétaire de la cible peut répondre une seule fois. */
  canReply: boolean
  /** Réservation COMPLETED non encore notée, côté acheteur. */
  reviewableReservationId?: string | null
}

/** Liste des avis vérifiés d'une offre ou d'un marchand, triée par pertinence. */
export function ReviewsSection({
  targetType,
  targetId,
  canReply,
  reviewableReservationId = null,
}: ReviewsSectionProps) {
  const user = useAuthStore((state) => state.user)
  const [reviews, setReviews] = useState<ReviewList | null>(null)
  const [error, setError] = useState<string | null>(null)

  const fetchReviews = useCallback(
    () =>
      targetType === 'OFFER'
        ? getOfferReviews(targetId)
        : getMerchantReviews(targetId),
    [targetType, targetId],
  )

  const load = async (): Promise<void> => {
    try {
      setReviews(await fetchReviews())
      setError(null)
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : 'Avis indisponibles.')
    }
  }

  useEffect(() => {
    if (user === null) return
    let active = true
    fetchReviews()
      .then((data) => {
        if (active) {
          setReviews(data)
          setError(null)
        }
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Avis indisponibles.')
      })
    return () => {
      active = false
    }
  }, [fetchReviews, user])

  const vote = async (id: string, isHelpful: boolean): Promise<void> => {
    await voteReview(id, isHelpful)
    await load()
  }

  const reply = async (id: string, content: string): Promise<void> => {
    await replyToReview(id, content)
    await load()
  }

  if (user === null) {
    return (
      <section className="mt-10">
        <h2 className="text-h2">Avis vérifiés</h2>
        <p className="mt-3 text-sm text-ink-2">
          <Link to="/login" className="text-leaf underline">
            Connectez-vous
          </Link>{' '}
          pour consulter les avis.
        </p>
      </section>
    )
  }

  return (
    <section className="mt-10">
      <h2 className="text-h2">Avis vérifiés</h2>
      <p className="mt-2 text-sm text-ink-2" aria-live="polite">
        {reviews === null ? 'Chargement…' : `${reviews.total} avis · triés par pertinence`}
      </p>
      {error !== null && (
        <p role="alert" className="mt-3 text-sm font-semibold text-warn">
          {error}
        </p>
      )}
      {reviewableReservationId !== null && (
        <div className="mt-4">
          <ReviewForm
            reservationId={reviewableReservationId}
            targetType={targetType}
            onCreated={() => void load()}
          />
        </div>
      )}

      <ul className="mt-4 grid gap-3">
        {(reviews?.items ?? []).map((review) => (
          <ReviewItem
            key={review.id}
            review={review}
            currentUserId={user.id}
            canReply={canReply}
            onVote={(id, isHelpful) => vote(id, isHelpful)}
            onReply={(id, content) => reply(id, content)}
          />
        ))}
      </ul>
    </section>
  )
}
