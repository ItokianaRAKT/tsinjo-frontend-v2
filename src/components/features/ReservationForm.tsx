import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../ui/Icon'
import { issueMessage } from '../../lib/zodIssues'
import type { Offer } from '../../schemas/offer.schema'
import { reservationDraftSchema } from '../../schemas/reservation.schema'
import { createReservation } from '../../services/reservations.service'
import { useAuthStore } from '../../store/useAuthStore'

interface ReservationFormProps {
  offer: Offer
  onCreated: () => void
}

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
      <p className="notice">
        <Link to="/login" className="all-link">
          Connectez-vous
        </Link>{' '}
        pour réserver ce panier.
      </p>
    )
  }

  return (
    <form onSubmit={submit} className="stack panel">
      <h2>Réserver ce panier</h2>
      <p className="meta-list">
        {offer.quantityAvailable} disponible(s). Le stock est décrémenté à la réservation.
      </p>
      <label className="form-field">
        <span>Quantité</span>
        <div className="input-shell">
          <input
            type="number"
            min={1}
            max={offer.quantityAvailable}
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
          />
        </div>
      </label>
      <label className="form-field">
        <span>Heure approximative de passage</span>
        <div className="input-shell">
          <input
            type="datetime-local"
            value={pickup}
            max={localInput(offer.pickupDeadline)}
            onChange={(event) => setPickup(event.target.value)}
          />
        </div>
      </label>
      <p className="meta-list">
        Règle d’expiration : passé l’heure indiquée, la réservation est classée NO_SHOW 1 h après,
        sans nouvelle validation.
      </p>
      {error !== null && (
        <p role="alert" className="publish-error">
          {error}
        </p>
      )}
      <button type="submit" disabled={saving} className="button">
        {saving ? (
          'Réservation…'
        ) : (
          <>Confirmer la réservation <Icon name="arrow" /></>
        )}
      </button>
    </form>
  )
}
