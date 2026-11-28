import { useState, type FormEvent } from 'react'
import type { ReviewTargetType } from '../../schemas/review.schema'
import { createReview } from '../../services/reviews.service'

interface ReviewFormProps {
  reservationId: string
  targetType: ReviewTargetType
  onCreated: () => void
}

const RATINGS = [1, 2, 3, 4, 5] as const
const FIELD =
  'w-full rounded-xl border-0 bg-paper px-4 py-3 text-ink shadow-[inset_0_0_0_1.5px_var(--color-line)]'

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
    <form onSubmit={submit} className="grid gap-3 border-t border-line pt-4">
      <h3 className="font-semibold">Laisser un avis vérifié</h3>
      <fieldset className="flex flex-wrap gap-2">
        <legend className="sr-only">Note de 1 à 5 étoiles</legend>
        {RATINGS.map((value) => (
          <label key={value} className="cursor-pointer text-sm">
            <input
              type="radio"
              name={`rating-${reservationId}`}
              value={value}
              checked={rating === value}
              onChange={() => setRating(value)}
              className="mr-1 accent-leaf"
            />
            {value} ★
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
        className={FIELD}
      />
      {error !== null && (
        <p role="alert" className="text-sm font-semibold text-warn">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={saving}
        className="cursor-pointer justify-self-start rounded-full border-0 bg-leaf px-5 py-2 text-sm font-semibold text-paper disabled:opacity-60"
      >
        {saving ? 'Envoi…' : 'Publier mon avis'}
      </button>
    </form>
  )
}
