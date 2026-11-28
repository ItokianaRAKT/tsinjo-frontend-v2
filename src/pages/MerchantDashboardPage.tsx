import { Link } from 'react-router-dom'
import { MerchantShopForm } from '../components/features/MerchantShopForm'
import { PublishOfferForm } from '../components/features/PublishOfferForm'
import { useMyShop } from '../hooks/useMyShop'
import { useAuthStore } from '../store/useAuthStore'

/**
 * Route `/merchant` : boutique du compte connecté et publication réelle
 * d'une offre (upload des photos puis `POST /offers`).
 */
export function MerchantDashboardPage() {
  const user = useAuthStore((state) => state.user)
  const { shop, loading, error, reload } = useMyShop()

  if (user === null) {
    return (
      <section className="px-pad py-14">
        <h1>Espace commerçant</h1>
        <p className="mt-4 text-ink-2">
          Connectez-vous pour gérer votre boutique et publier une offre.{' '}
          <Link to="/login" className="font-semibold text-leaf">
            Se connecter
          </Link>
        </p>
      </section>
    )
  }

  const isMerchant = user.role === 'MERCHANT'

  return (
    <section className="px-pad py-14">
      <header>
        <p className="text-[0.82rem] font-semibold uppercase tracking-[0.08em] text-leaf">
          Espace commerçant
        </p>
        <h1 className="mt-3 max-w-[14ch] text-[clamp(2.4rem,6vw,4.2rem)]">
          Un surplus ? Offrez-lui une seconde chance.
        </h1>
        <p className="mt-4 max-w-[46ch] text-ink-2">
          Créez votre boutique, puis publiez vos invendus avec leurs photos et leur point de
          retrait géolocalisé.
        </p>
      </header>

      {error !== null && (
        <p role="alert" className="mt-8 font-semibold text-warn">
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-10 text-ink-2">Chargement de votre boutique…</p>
      ) : (
        <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] lg:gap-16">
          <MerchantShopForm key={shop?.id ?? 'new'} shop={shop} onSaved={reload} />
          <PublishOfferForm shop={shop} isMerchant={isMerchant} />
        </div>
      )}
    </section>
  )
}
