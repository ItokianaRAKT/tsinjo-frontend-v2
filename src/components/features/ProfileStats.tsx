import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Reservation } from '../../schemas/reservation.schema'
import { getMyReservations } from '../../services/reservations.service'
import { useAuthStore } from '../../store/useAuthStore'
import { Icon } from '../ui/Icon'

const STAT_ROW = 'flex items-baseline gap-[1.4rem] border-b border-line py-4'
const LINK_CLASS =
  'mt-6 inline-flex items-center gap-2 font-semibold text-leaf no-underline hover:underline'

/** Impact réel : réservations récupérées et annulations du compte connecté. */
export function ProfileStats() {
  const user = useAuthStore((state) => state.user)
  const [reservations, setReservations] = useState<Reservation[]>([])

  useEffect(() => {
    if (user === null) return
    let active = true
    getMyReservations({ role: 'buyer' })
      .then((list) => {
        if (active) setReservations(list)
      })
      .catch(() => {
        if (active) setReservations([])
      })
    return () => {
      active = false
    }
  }, [user])

  const completed = reservations.filter((item) => item.status === 'COMPLETED')
  const saved = completed.reduce((total, item) => total + item.quantity, 0)
  const stats: readonly { value: string; label: string }[] = [
    { value: String(saved), label: 'produits récupérés' },
    { value: String(completed.length), label: 'réservations complétées' },
    { value: String(user?.consecutiveCancellations ?? 0), label: 'annulations consécutives' },
  ]

  return (
    <section>
      <h2 className="text-h2">Votre impact</h2>
      <span aria-hidden="true" className="mt-3 mb-2 block h-[3px] w-10 bg-lime" />

      {stats.map((stat) => (
        <div key={stat.label} className={STAT_ROW}>
          <b className="min-w-[5ch] font-serif text-[2.8rem] leading-none">{stat.value}</b>
          <span>{stat.label}</span>
        </div>
      ))}

      <Link to="/reservations" className={LINK_CLASS}>
        Voir mes réservations
        <Icon name="arrow" />
      </Link>
    </section>
  )
}
