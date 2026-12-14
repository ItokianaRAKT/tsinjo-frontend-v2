import { useEffect, useState } from 'react'
import { HomeHero } from '../components/features/home/HomeHero'
import { HomeHowItWorks } from '../components/features/home/HomeHowItWorks'
import { HomeImpact } from '../components/features/home/HomeImpact'
import { HomeJoin } from '../components/features/home/HomeJoin'
import { HomeOffers } from '../components/features/home/HomeOffers'
import { HomeValues } from '../components/features/home/HomeValues'
import type { Offer } from '../schemas/offer.schema'
import { listOffers } from '../services/offers.service'

/** Route `/` : accueil éditorial, alimenté par `GET /offers`. */
export function HomePage() {
  const [offers, setOffers] = useState<Offer[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    // shortcut: chiffres d'impact calculés sur la 1re page (100 max), passer à un endpoint de stats au-delà.
    listOffers({ limit: 100 })
      .then((data) => {
        if (active) setOffers(data)
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Offres indisponibles.')
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="home-page">
      <HomeHero />
      <HomeValues />
      <HomeOffers offers={offers} error={error} />
      <HomeImpact offers={offers} />
      <HomeHowItWorks />
      <HomeJoin />
    </div>
  )
}
