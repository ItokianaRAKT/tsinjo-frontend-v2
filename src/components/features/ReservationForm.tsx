import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { issueMessage } from '../../lib/zodIssues'
import type { Offer } from '../../schemas/offer.schema'
import { reservationDraftSchema } from '../../schemas/reservation.schema'
import { createReservation } from '../../services/reservations.service'
import { useAuthStore } from '../../store/useAuthStore'

interface ReservationFormProps {
  offer: Offer
  onCreated: () => void
}

const FIELD_CLASS =
  'w-full rounded-xl border-0 bg-paper-2 px-4 py-3 text-ink shadow-[inset_0_0_0_1.5px_var(--color-line)]'
const BUTTON_CLASS =
  'w-full cursor-pointer rounded-full border-0 bg-leaf px-6 py-3 font-semibold text-paper disabled:opacity-60 sm:w-auto'

function localInput(iso: string): string {
  const date = new Date(Date.parse(iso) - new Date().getTimezoneOffset() * 60_000)
  return date.toISOString().slice(0, 16)
}

/** Formulaire réel de `POST /reservations` : quantité + heure de passage. */
export function ReservationForm({ offer, onCreated }: ReservationFormProps) {
  const user = useAuthStore((state) => state.user)
  const [quantity, setQuantity] = useState('1')
  const [pickup, setPickup] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    const parsed = reservationDraftSchema(offer).safeParse({
      quantity,
      estimatedPickupTime: pickup,
    })
    if (!parsed.success) {
      const first = parsed.error.issues[0]
      setError(first === undefined ? 'Formulaire invalide.' : issueMessage(first))
      return
    }
    setSaving(true)
    setError(null)
    try {
      await createReservation({ offerId: offer.id, ...parsed.data })
      setPickup('')
      onCreated()
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : 'Réservation impossible.')
    } finally {
      setSaving(false)
    }
  }

  if (user === null) {
    return (
      <p className="rounded-2xl bg-paper-2 p-5 text-sm text-ink-2">
        <Link to="/login" className="font-semibold text-leaf underline">
          Connectez-vous
        </Link>{' '}
        pour réserver ce panier.
      </p>
    )
  }

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-2xl bg-paper-2 p-5">
      <h2 className="text-h3">Réserver ce panier</h2>
      <p className="text-sm text-ink-2">
        {offer.quantityAvailable} disponible(s). Le stock est décrémenté à la réservation.
      </p>
      <label className="grid gap-1 text-sm font-semibold">
        Quantité
        <input
          type="number"
          min={1}
          max={offer.quantityAvailable}
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          className={FIELD_CLASS}
        />
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        Heure approximative de passage
        <input
          type="datetime-local"
          value={pickup}
          max={localInput(offer.pickupDeadline)}
          onChange={(event) => setPickup(event.target.value)}
          className={FIELD_CLASS}
        />
      </label>
      <p className="text-xs text-ink-2">
        Règle d’expiration : passé l’heure indiquée, la réservation est classée NO_SHOW 1 h
        après, sans nouvelle validation.
      </p>
      {error !== null && (
        <p role="alert" className="text-sm font-semibold text-warn">
          {error}
        </p>
      )}
      <button type="submit" disabled={saving} className={BUTTON_CLASS}>
        {saving ? 'Réservation…' : 'Confirmer la réservation'}
      </button>
    </form>
  )
}
