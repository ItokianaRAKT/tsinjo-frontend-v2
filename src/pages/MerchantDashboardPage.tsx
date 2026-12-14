import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MerchantShopForm } from '../components/features/MerchantShopForm'
import { MyOfferCard } from '../components/features/offers/MyOfferCard'
import { OffersHero } from '../components/features/offers/OffersHero'
import { PublishOfferModal } from '../components/features/offers/PublishOfferModal'
import { ReceivedReservations } from '../components/features/offers/ReceivedReservations'
import { Icon } from '../components/ui/Icon'
import { Tabs } from '../components/ui/Tabs'
import { useMyOffers } from '../hooks/useMyOffers'
import { useMyShop } from '../hooks/useMyShop'
import { useAuthStore } from '../store/useAuthStore'

type Tab = 'online' | 'received' | 'finished'

const EMPTY: Record<Tab, string> = {
  online: 'Aucune offre en ligne pour le moment. Publiez votre premier produit !',
  received: 'Aucune réservation reçue pour le moment.',
  finished: 'Aucune offre terminée.',
}

/** Route `/merchant` : « Mes offres » — en ligne, réservations reçues, terminées ; publication en modale. */
export function MerchantDashboardPage() {
  const user = useAuthStore((state) => state.user)
  const { shop, loading: shopLoading, error: shopError, reload: reloadShop } = useMyShop()
  const { online, received, finished, loading, error, reload } = useMyOffers()
  const [tab, setTab] = useState<Tab>('online')
  const [publishing, setPublishing] = useState(false)

  const countOf = (offerId: string): number =>
    received.filter((reservation) => reservation.offerId === offerId).length
  const list = tab === 'online' ? online : finished
  const failure = shopError ?? error

  return (
    <div className="offers-page">
      <OffersHero onPublish={user !== null && shop !== null ? () => setPublishing(true) : undefined} />

      <section className="offers-content frame">
        {user === null ? (
          <div className="offers-empty">
            <p>Connectez-vous pour publier et suivre vos offres.</p>
            <Link to="/login" className="button">
              <span>Se connecter</span> <Icon name="arrow" />
            </Link>
          </div>
        ) : failure !== null ? (
          <p role="alert" className="offers-error">
            {failure}
          </p>
        ) : shopLoading ? (
          <p aria-live="polite">Chargement de votre boutique…</p>
        ) : shop === null ? (
          <MerchantShopForm key="new" shop={null} onSaved={reloadShop} />
        ) : (
          <>
            <Tabs
              ariaLabel="Mes offres"
              className="offers-tabs"
              value={tab}
              onChange={(id) => setTab(id as Tab)}
              tabs={[
                { id: 'online', label: <><Icon name="bag" /> En ligne</>, count: online.length },
                { id: 'received', label: <><Icon name="calendar" /> Réservations reçues</>, count: received.length },
                { id: 'finished', label: <><Icon name="check" /> Terminées</>, count: finished.length },
              ]}
            />
            <div role="tabpanel" aria-busy={loading}>
              {loading ? (
                <p aria-live="polite">Chargement de vos offres…</p>
              ) : tab === 'received' ? (
                received.length === 0 ? <p className="offers-empty">{EMPTY.received}</p> : <ReceivedReservations reservations={received} />
              ) : list.length === 0 ? (
                <p className="offers-empty">{EMPTY[tab]}</p>
              ) : (
                <div className="offers-grid">
                  {list.map((offer) => (
                    <MyOfferCard key={offer.id} offer={offer} reservations={countOf(offer.id)} />
                  ))}
                </div>
              )}
            </div>
            <PublishOfferModal
              open={publishing}
              onClose={() => setPublishing(false)}
              shop={shop}
              isMerchant={user.role === 'MERCHANT'}
              onPublished={reload}
            />
          </>
        )}
      </section>
    </div>
  )
}
