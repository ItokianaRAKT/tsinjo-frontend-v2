import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { PageHead } from '../components/figma/MakeUI'
import { ReportModal } from '../components/features/ReportModal'
import { ReviewsSection } from '../components/features/ReviewsSection'
import { Icon } from '../components/ui/Icon'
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
      <section className="section frame">
        <PageHead
          backTo="/explorer"
          backLabel="Retour au catalogue"
          title="Boutique introuvable"
        />
        <p role="alert" className="notice notice--alert">
          {error ?? 'Chargement…'}
        </p>
      </section>
    )
  }

  const canReply = user?.merchant?.id === shop.id

  return (
    <section className="section frame">
      <PageHead
        backTo="/explorer"
        backLabel="Retour au catalogue"
        title={shop.businessName}
        description="La boutique et ses avis vérifiés."
      >
        <div className="meta-list">
          {shop.isVerified && (
            <span className="badge badge--blush"><Icon name="check" /> Vérifiée</span>
          )}
          {shop.reviewCount > 0 && (
            <span>
              <Icon name="star" /> {shop.averageRating.toFixed(1)} ({shop.reviewCount} avis)
            </span>
          )}
          <ReportModal targetType="USER" targetId={ownerId} />
        </div>
      </PageHead>

      <div className="panel stack">
        {shop.description !== null && <p>{shop.description}</p>}
        <p className="meta-list">
          <span><Icon name="pin" /> {shop.address}</span>
          <span><Icon name="home" /> {shop.quartier}</span>
        </p>
      </div>

      <ReviewsSection
        targetType="MERCHANT"
        targetId={shop.id}
        canReply={canReply}
        reviewableReservationId={reviewableId}
      />
    </section>
  )
}
