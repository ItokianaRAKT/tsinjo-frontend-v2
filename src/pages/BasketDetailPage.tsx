import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageHead, PhotoPlaceholder } from '../components/figma/MakeUI'
import { ReportModal } from '../components/features/ReportModal'
import { ReservationForm } from '../components/features/ReservationForm'
import { ReviewsSection } from '../components/features/ReviewsSection'
import { Icon } from '../components/ui/Icon'
import { formatAr, formatDateTime, formatDistance, haversineKm } from '../lib/format'
import { variantOf } from '../lib/makeVariants'
import { FOOD_CATEGORY_LABELS, mainImageOf, type Offer } from '../schemas/offer.schema'
import { getOffer } from '../services/offers.service'
import { getMyReservations } from '../services/reservations.service'
import { useFilterStore } from '../store'
import { useAuthStore } from '../store/useAuthStore'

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
    return (
      <section className="section frame">
        <p className="notice">Chargement…</p>
      </section>
    )
  }
  if (current === null) {
    return (
      <section className="section frame">
        <PageHead
          backTo="/explorer"
          backLabel="Retour au catalogue"
          title="Offre introuvable"
          description="Cette offre n’est plus disponible."
        />
        <p role="alert" className="notice notice--alert">
          {error ?? 'Offre introuvable.'}
        </p>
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
    <section className="section frame">
      <PageHead
        backTo="/explorer"
        backLabel="Retour au catalogue"
        title={current.title}
        description={FOOD_CATEGORY_LABELS[current.category]}
      />

      <div className="detail-grid">
        <div className="detail-photo">
          {image !== null ? (
            <img src={image.url} alt={current.title} />
          ) : (
            <PhotoPlaceholder
              label={`Photo · ${current.title}`}
              variant={variantOf(current.category)}
            />
          )}
          {discount !== null && <span className="save-tag">-{discount}%</span>}
        </div>

        <div className="detail-panel panel">
          <div className="price">
            <strong>{current.price === 0 ? 'Gratuit' : formatAr(current.price)}</strong>
            {current.originalPrice !== null && current.originalPrice > current.price && (
              <del>{formatAr(current.originalPrice)}</del>
            )}
          </div>

          {current.description !== null && <p>{current.description}</p>}

          <div className="meta-list">
            <span><Icon name="bag" /> {current.quantityAvailable} disponible(s)</span>
            <span><Icon name="pin" /> {current.address}</span>
            {current.quartier !== null && <span><Icon name="home" /> {current.quartier}</span>}
            {distanceKm !== null && <span><Icon name="arrow" /> {formatDistance(distanceKm)}</span>}
          </div>

          <div className="meta-list">
            <span><Icon name="calendar" /> DLC : {formatDateTime(current.expirationDate)}</span>
            <span><Icon name="clock" /> Retrait avant : {formatDateTime(current.pickupDeadline)}</span>
          </div>

          {merchant !== null ? (
            <div className="meta-list">
              <strong>{merchant.businessName}</strong>
              {merchant.isVerified && (
                <span className="badge badge--blush"><Icon name="check" /> Vérifiée</span>
              )}
              {merchant.reviewCount > 0 && (
                <span>
                  <Icon name="star" /> {merchant.averageRating.toFixed(1)} ({merchant.reviewCount} avis)
                </span>
              )}
            </div>
          ) : (
            <p className="text-[13px] font-semibold text-ink-2">
              Publié par {current.creator.fullName}
            </p>
          )}

          <div className="meta-list">
            {merchant !== null && (
              <Link
                className="all-link"
                to={`/merchants/${merchant.id}?owner=${current.creatorId}`}
              >
                Voir la boutique <Icon name="arrow" />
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
            <p className="notice">Cette offre n’est plus réservable.</p>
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
