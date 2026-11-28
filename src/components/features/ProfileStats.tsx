import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Reservation } from '../../schemas/reservation.schema'
import { getMyReservations } from '../../services/reservations.service'
import { useAuthStore } from '../../store/useAuthStore'
import { Icon } from '../ui/Icon'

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
    <section className="stack">
      <h2>Votre impact</h2>
      {stats.map((stat) => (
        <p key={stat.label} className="meta-list border-b border-line py-4">
          <b className="font-serif text-[2.8rem] leading-none">{stat.value}</b>
          <span>{stat.label}</span>
        </p>
      ))}
      <Link to="/reservations" className="all-link">
        Voir mes réservations
        <Icon name="arrow" />
      </Link>
    </section>
  )
}
