import { useState, type FormEvent } from 'react'
import { Icon } from '../ui/Icon'
import type { ReviewTargetType } from '../../schemas/review.schema'
import { createReview } from '../../services/reviews.service'

interface ReviewFormProps {
  reservationId: string
  targetType: ReviewTargetType
  onCreated: () => void
}

const RATINGS = [1, 2, 3, 4, 5] as const

/** Avis vérifié : une seule note par réservation COMPLETED, côté backend. */
export function ReviewForm({ reservationId, targetType, onCreated }: ReviewFormProps) {
  const [rating, setRating] = useState<number>(5)
  const [comment, setComment] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      await createReview({
        reservationId,
        targetType,
        rating,
        comment: comment.trim() === '' ? undefined : comment.trim(),
      })
      onCreated()
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : 'Avis impossible.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="stack">
      <h3>Laisser un avis vérifié</h3>
      <fieldset className="meta-list">
        <legend className="sr-only">Note de 1 à 5 étoiles</legend>
        {RATINGS.map((value) => (
          <label key={value} className="cursor-pointer text-sm">
            <input
              type="radio"
              name={`rating-${reservationId}`}
              value={value}
              checked={rating === value}
              onChange={() => setRating(value)}
              className="accent-[var(--wine)]"
            />
            {value} <Icon name="star" />
          </label>
        ))}
      </fieldset>
      <textarea
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        maxLength={2000}
        rows={3}
        placeholder="Votre commentaire (facultatif)"
        aria-label="Commentaire de l’avis"
      />
      {error !== null && <p role="alert" className="publish-error">{error}</p>}
      <button type="submit" disabled={saving} className="button justify-self-start">
        {saving ? (
          'Envoi…'
        ) : (
          <>Publier mon avis <Icon name="arrow" /></>
        )}
      </button>
    </form>
  )
}
