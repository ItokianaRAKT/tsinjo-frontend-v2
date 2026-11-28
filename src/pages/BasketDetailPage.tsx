import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ReportModal } from '../components/features/ReportModal'
import { ReservationForm } from '../components/features/ReservationForm'
import { ReviewsSection } from '../components/features/ReviewsSection'
import { formatAr, formatDateTime, formatDistance, haversineKm } from '../lib/format'
import {
  FOOD_CATEGORY_LABELS,
  mainImageOf,
  type Offer,
} from '../schemas/offer.schema'
import { getOffer } from '../services/offers.service'
import { getMyReservations } from '../services/reservations.service'
import { useFilterStore } from '../store'
import { useAuthStore } from '../store/useAuthStore'

const META_CLASS = 'flex flex-wrap gap-x-5 gap-y-2 text-ink-2'

/** Route `/offers/:id` : détail d'une offre servie par `GET /offers/:id`. */
export function BasketDetailPage() {
  const { id } = useParams<{ id: string }>()
  const lat = useFilterStore((state) => state.lat)
  const lng = useFilterStore((state) => state.lng)
  const [offer, setOffer] = useState<Offer | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (id === undefined) return
    let active = true
    getOffer(id)
      .then((data) => {
        if (!active) return
        setError(null)
        setOffer(data)
      })
      .catch((cause: unknown) => {
        if (!active) return
        setError(cause instanceof Error ? cause.message : 'Impossible de charger cette offre.')
      })
    return () => {
      active = false
    }
  }, [id])

  const current = offer !== null && offer.id === id ? offer : null
  const user = useAuthStore((state) => state.user)
  const [reviewableId, setReviewableId] = useState<string | null>(null)

  useEffect(() => {
    if (user === null || current === null) return
    let active = true
    getMyReservations({ role: 'buyer', status: 'COMPLETED' })
      .then((list) => {
        if (active) setReviewableId(list.find((item) => item.offerId === current.id)?.id ?? null)
      })
      .catch(() => {
        if (active) setReviewableId(null)
      })
    return () => {
      active = false
    }
  }, [user, current])

  if (id !== undefined && current === null && error === null) {
    return <p className="px-pad py-14 text-ink-2">Chargement…</p>
  }
  if (current === null) {
    return (
      <section className="px-pad py-14">
        <p role="alert" className="font-semibold text-warn">
          {error ?? 'Offre introuvable.'}
        </p>
        <Link to="/explorer" className="mt-4 inline-block text-leaf">
          Retour au catalogue
        </Link>
      </section>
    )
  }

  const image = mainImageOf(current)
  const merchant = current.merchant
  const canReply = user !== null && merchant !== null && user.merchant?.id === merchant.id
  const discount = merchant === null ? null : current.discountPercentage
  const distanceKm =
    current.distanceKm ??
    (lat !== null && lng !== null
      ? haversineKm(lat, lng, current.latitude, current.longitude)
      : null)

  return (
    <section className="px-pad pb-16 pt-10">
      <Link to="/explorer" className="text-sm text-leaf">
        ← Retour au catalogue
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_1fr]">
        <div className="relative overflow-hidden rounded-[2rem_0.6rem_2rem_0.6rem] bg-paper-2">
          {image !== null ? (
            <img src={image.url} alt={current.title} className="h-full w-full object-cover" />
          ) : (
            <div className="grid aspect-[4/3] place-items-center text-ink-2">
              {FOOD_CATEGORY_LABELS[current.category]}
            </div>
          )}
          {discount !== null && (
            <span className="absolute left-3 top-3 rounded-full bg-lime px-3 py-1 font-semibold text-ink">
              -{discount}%
            </span>
          )}
        </div>

        <div className="grid content-start gap-4">
          <p className="text-[0.82rem] font-semibold uppercase tracking-[0.08em] text-leaf">
            {FOOD_CATEGORY_LABELS[current.category]}
          </p>
          <h1 className="text-[clamp(2rem,5vw,3.4rem)]">{current.title}</h1>

          <div className="flex flex-wrap items-baseline gap-x-3">
            <b className="font-serif text-[2rem]">
              {current.price === 0 ? 'Gratuit' : formatAr(current.price)}
            </b>
            {current.originalPrice !== null && current.originalPrice > current.price && (
              <s className="text-ink-2">{formatAr(current.originalPrice)}</s>
            )}
          </div>

          {current.description !== null && <p>{current.description}</p>}

          <div className={META_CLASS}>
            <span>{current.quantityAvailable} disponible(s)</span>
            <span>{current.address}</span>
            {current.quartier !== null && <span>{current.quartier}</span>}
            {distanceKm !== null && <span>{formatDistance(distanceKm)}</span>}
          </div>

          <div className={META_CLASS}>
            <span>DLC : {formatDateTime(current.expirationDate)}</span>
            <span>Retrait avant : {formatDateTime(current.pickupDeadline)}</span>
          </div>

          <div className="mt-2 border-t border-line pt-4">
            {merchant !== null ? (
              <p className="grid gap-1">
                <span className="font-semibold">
                  {merchant.businessName}
                  {merchant.isVerified && (
                    <span className="ml-2 rounded-full bg-mint px-2 py-0.5 text-xs">
                      Vérifié
                    </span>
                  )}
                </span>
                {merchant.reviewCount > 0 && (
                  <span className="text-sm text-ink-2">
                    ★ {merchant.averageRating.toFixed(1)} ({merchant.reviewCount} avis)
                  </span>
                )}
              </p>
            ) : (
              <p className="text-sm text-ink-2">Publié par {current.creator.fullName}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2 text-sm">
            {merchant !== null && (
              <Link
                to={`/merchants/${merchant.id}?owner=${current.creatorId}`}
                className="text-leaf underline"
              >
                Voir la boutique
              </Link>
            )}
            <ReportModal targetType="OFFER" targetId={current.id} />
          </div>

          {current.status === 'ACTIVE' ? (
            <ReservationForm
              offer={current}
              onCreated={() => {
                if (id !== undefined) void getOffer(id).then(setOffer)
              }}
            />
          ) : (
            <p className="text-sm text-ink-2">Cette offre n’est plus réservable.</p>
          )}
        </div>
      </div>

      <ReviewsSection
        targetType="OFFER"
        targetId={current.id}
        canReply={canReply}
        reviewableReservationId={reviewableId}
      />
    </section>
  )
}
