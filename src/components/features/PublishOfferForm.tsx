import { usePublishOfferForm } from '../../hooks/usePublishOfferForm'
import { Icon } from '../ui/Icon'
import { AvailabilitySection } from './publish/AvailabilitySection'
import { ProductSection } from './publish/ProductSection'
import { QuantityPriceSection } from './publish/QuantityPriceSection'

const SUBMIT_CLASS =
  'inline-flex cursor-pointer items-center gap-2 rounded-full border-0 bg-ink px-6 py-3.5 font-semibold text-paper transition-colors hover:bg-leaf'

/**
 * Formulaire de création d’une offre anti-gaspi (maquette : `pagePublish`) :
 * la validation revient à `useOfferStore.publishOffer()` via le hook, qui
 * affiche les issues Zod par champ puis confirme la publication.
 * Découpé en trois sections pour rester lisible (< 150 lignes par fichier).
 */
export function PublishOfferForm() {
  const { values, errors, success, setValue, handleSubmit } = usePublishOfferForm()
  const section = { values, errors, setValue }

  return (
    <form id="publish-form" noValidate onSubmit={handleSubmit} className="scroll-mt-24">
      <ProductSection {...section} />
      <QuantityPriceSection {...section} />
      <AvailabilitySection {...section} />

      {errors.form !== undefined && (
        <p role="alert" className="mb-4 font-semibold text-warn">
          {errors.form}
        </p>
      )}

      {success !== null && (
        <p
          role="status"
          className="mb-4 flex items-center gap-2 rounded-[2rem_0.6rem_2rem_0.6rem] bg-paper-2 px-5 py-4 font-semibold"
        >
          <Icon name="check" className="text-leaf" />
          Offre « {success} » publiée ! Elle apparaît dans « Mes publications ».
        </p>
      )}

      <button type="submit" className={SUBMIT_CLASS}>
        Publier l’offre
        <Icon name="arrow" />
      </button>
    </form>
  )
}
