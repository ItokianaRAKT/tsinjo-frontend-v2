import { useState } from 'react'
import { Link } from 'react-router-dom'
import reservationPage from '../assets/images/reservation_page.png'
import { LeafMark } from '../components/figma/MakeUI'
import { ReservationCard } from '../components/features/ReservationCard'
import { ReviewForm } from '../components/features/ReviewForm'
import { Icon } from '../components/ui/Icon'
import { Tabs } from '../components/ui/Tabs'
import { useMyReservations } from '../hooks/useMyReservations'
import type { Reservation } from '../schemas/reservation.schema'
import { cancelByBuyer, cancelByCreator, confirmPickup } from '../services/reservations.service'
import { useAuthStore } from '../store/useAuthStore'

type Tab = 'buyer' | 'creator'

const EMPTY_COPY: Record<Tab, { title: string; text: string; to: string; label: string }> = {
  buyer: {
    title: 'Vous n’avez pas encore de réservation.',
    text: 'Explorez les offres disponibles près de chez vous pour réserver un panier.',
    to: '/explorer',
    label: 'Explorer les offres',
  },
  creator: {
    title: 'Aucune réservation reçue pour le moment.',
    text: 'Les réservations faites sur vos offres apparaîtront ici.',
    to: '/merchant',
    label: 'Voir mes offres',
  },
}

/** Route `/reservations` : réservations effectuées/reçues, alimentées par `GET /reservations/me`. */
export function ReservationsPage() {
  const user = useAuthStore((state) => state.user)
  const { buyer, creator, loading, error, actionError, clearActionError, reload, act } =
    useMyReservations()
  const [tab, setTab] = useState<Tab>('buyer')
  const [reviewed, setReviewed] = useState<ReadonlySet<string>>(new Set())

  const activeList = tab === 'buyer' ? buyer : creator
  const pending = (activeList ?? []).filter((reservation) => reservation.status === 'PENDING').length
  const empty = EMPTY_COPY[tab]
  const title = tab === 'buyer' ? 'Mes réservations' : 'Réservations reçues'

  const changeTab = (id: string): void => {
    setTab(id as Tab)
    clearActionError()
  }

  return (
    <div className="reservations-page">
      <section className="reservations-hero frame">
        <div className="reservations-hero-copy">
          <p className="catalog-kicker">Suivi des paniers</p>
          <h1>
            Mes
            <br />
            <span>réservations</span> <LeafMark />
          </h1>
          <p>
            Retrouvez vos réservations en cours,
            <br />
            confirmées ou passées, en un seul endroit.
          </p>
        </div>
        <div className="reservations-hero-image">
          <img src={reservationPage} alt="Produits locaux sur un étal de marché" />
        </div>
      </section>

      <section className="reservations-content frame">
        <Tabs
          ariaLabel="Type de réservations"
          className="reservation-tabs"
          value={tab}
          onChange={changeTab}
          tabs={[
            {
              id: 'buyer',
              label: (
                <>
                  <Icon name="bag" /> Mes réservations
                </>
              ),
              count: buyer?.length ?? 0,
            },
            {
              id: 'creator',
              label: (
                <>
                  <Icon name="calendar" /> Réservations reçues
                </>
              ),
              count: creator?.length ?? 0,
            },
          ]}
        />

        {user === null ? (
          <div className="reservation-empty">
            <p className="reservation-empty-title">Connectez-vous pour suivre vos réservations.</p>
            <p>Retrouvez ici vos paniers réservés et les demandes reçues sur vos offres.</p>
            <Link to="/login" className="button">
              Se connecter <Icon name="arrow" />
            </Link>
          </div>
        ) : (
          <div
            className="reservation-group"
            id="reservation-panel"
            role="tabpanel"
            aria-label={title}
          >
            <div className="reservation-group-heading">
              <h2>
                <Icon name={tab === 'buyer' ? 'bag' : 'calendar'} />
                {title}
              </h2>
              <span>
                <i className={pending > 0 ? (tab === 'buyer' ? 'green' : '') : 'muted'} />
                {pending} en attente · {(activeList ?? []).length} au total
              </span>
            </div>

            {error !== null && (
              <div className="reservation-feedback">
                <p role="alert" className="publish-error">
                  {error}
                </p>
                <button type="button" className="catalog-reset" onClick={() => void reload()}>
                  Réessayer
                </button>
              </div>
            )}
            {actionError !== null && (
              <p role="alert" className="publish-error reservation-feedback">
                {actionError}
              </p>
            )}

            {loading ? (
              <p className="reservation-loading">Chargement des réservations…</p>
            ) : activeList === null ? null : activeList.length === 0 ? (
              <div className="reservation-empty">
                <p className="reservation-empty-title">{empty.title}</p>
                <p>{empty.text}</p>
                <Link to={empty.to} className="button">
                  {empty.label} <Icon name="arrow" />
                </Link>
              </div>
            ) : (
              <ReservationList
                list={activeList}
                tab={tab}
                reviewed={reviewed}
                onReviewed={(id) => setReviewed((current) => new Set(current).add(id))}
                onAct={act}
              />
            )}
          </div>
        )}
      </section>
    </div>
  )
}

interface ReservationListProps {
  list: Reservation[]
  tab: Tab
  reviewed: ReadonlySet<string>
  onReviewed: (id: string) => void
  onAct: (id: string, action: (id: string) => Promise<unknown>) => Promise<void>
}

function ReservationList({ list, tab, reviewed, onReviewed, onAct }: ReservationListProps) {
  return (
    <div className="reservation-list">
      {list.map((reservation) => (
        <ReservationCard
          key={reservation.id}
          reservation={reservation}
          role={tab}
          onConfirm={(id) => onAct(id, confirmPickup)}
          onCancel={(id) => onAct(id, tab === 'buyer' ? cancelByBuyer : cancelByCreator)}
        >
          {tab === 'buyer' &&
            reservation.status === 'COMPLETED' &&
            !reviewed.has(reservation.id) && (
              <ReviewForm
                reservationId={reservation.id}
                targetType="OFFER"
                onCreated={() => onReviewed(reservation.id)}
              />
            )}
        </ReservationCard>
      ))}
    </div>
  )
}
