import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ReportModal } from '../components/features/ReportModal'
import { ReviewsSection } from '../components/features/ReviewsSection'
import type { PublicShop } from '../schemas/merchant.schema'
import { getMerchantById } from '../services/merchants.service'
import { getMyReservations } from '../services/reservations.service'
import { useAuthStore } from '../store/useAuthStore'

/** Route `/merchants/:id` : profil public, avis et signalement du propriétaire. */
export function MerchantPage() {
  const { id } = useParams<{ id: string }>()
  const [params] = useSearchParams()
  const user = useAuthStore((state) => state.user)
  const [shop, setShop] = useState<PublicShop | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reviewableId, setReviewableId] = useState<string | null>(null)

  // shortcut: ownerId n'est pas exposé par GET /merchants/:id ; il vient du lien depuis l'offre.
  const ownerId = params.get('owner')

  useEffect(() => {
    if (id === undefined) return
    let active = true
    getMerchantById(id)
      .then((data) => {
        if (active) {
          setShop(data)
          setError(null)
        }
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Boutique introuvable.')
      })
    return () => {
      active = false
    }
  }, [id])

  useEffect(() => {
    if (id === undefined || user === null) return
    let active = true
    getMyReservations({ role: 'buyer', status: 'COMPLETED' })
      .then((list) => {
        if (active) setReviewableId(list.find((item) => item.offer.merchantId === id)?.id ?? null)
      })
      .catch(() => {
        if (active) setReviewableId(null)
      })
    return () => {
      active = false
    }
  }, [id, user])

  if (id === undefined || shop === null) {
    return (
      <section className="px-pad py-14">
        <p role="alert" className="font-semibold text-warn">
          {error ?? 'Chargement…'}
        </p>
        <Link to="/explorer" className="mt-4 inline-block text-leaf">
          Retour au catalogue
        </Link>
      </section>
    )
  }

  const canReply = user?.merchant?.id === shop.id

  return (
    <section className="px-pad py-14">
      <Link to="/explorer" className="text-sm text-leaf">
        ← Retour au catalogue
      </Link>

      <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
        <div>
          <p className="text-[0.82rem] font-semibold uppercase tracking-[0.08em] text-leaf">
            Boutique du commerce
          </p>
          <h1 className="mt-2 text-[clamp(2.2rem,6vw,3.6rem)]">{shop.businessName}</h1>
          {shop.isVerified && <p className="mt-2 text-sm font-semibold text-leaf">✓ Vérifiée</p>}
          {shop.reviewCount > 0 && (
            <p className="mt-2 text-ink-2">
              ★ {shop.averageRating.toFixed(1)} ({shop.reviewCount} avis)
            </p>
          )}
        </div>
        <ReportModal targetType="USER" targetId={ownerId} />
      </div>

      {shop.description !== null && <p className="mt-6 max-w-[60ch]">{shop.description}</p>}
      <p className="mt-3 text-sm text-ink-2">
        {shop.address} · {shop.quartier}
      </p>

      <ReviewsSection
        targetType="MERCHANT"
        targetId={shop.id}
        canReply={canReply}
        reviewableReservationId={reviewableId}
      />
    </section>
  )
}
