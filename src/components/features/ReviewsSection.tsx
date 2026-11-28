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
      <section className="section panel">
        <h2>Avis vérifiés</h2>
        <p className="meta-list">
          <Link to="/login" className="all-link">
            Connectez-vous
          </Link>{' '}
          pour consulter les avis.
        </p>
      </section>
    )
  }

  return (
    <section className="section panel">
      <h2>Avis vérifiés</h2>
      <p className="meta-list" aria-live="polite">
        {reviews === null ? 'Chargement…' : `${reviews.total} avis · triés par pertinence`}
      </p>
      {error !== null && (
        <p role="alert" className="publish-error">
          {error}
        </p>
      )}
      {reviewableReservationId !== null && (
        <div>
          <ReviewForm
            reservationId={reviewableReservationId}
            targetType={targetType}
            onCreated={() => void load()}
          />
        </div>
      )}

      <ul className="stack">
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
