import { FOOD_CATEGORY_LABELS, FOOD_CATEGORY_VALUES } from '../../schemas/offer.schema'
import type { PublishFormErrors, PublishFormValues } from '../../hooks/usePublishOfferForm'
import { NumberField, SelectField, TextField } from '../ui/FormControls'

interface PublishOfferFieldsProps {
  values: PublishFormValues
  errors: PublishFormErrors
  isMerchant: boolean
  setValue: (field: keyof PublishFormValues, value: string) => void
}

const LEGEND_CLASS = 'mb-4 font-serif text-[1.5rem] font-bold'
const FIELDSET_CLASS = 'mb-9 border-0 p-0'

const categoryOptions = FOOD_CATEGORY_VALUES.map((value) => ({
  value,
  label: FOOD_CATEGORY_LABELS[value],
}))

/** Champs métier de l'offre ; le prix initial n'existe que pour les marchands. */
export function PublishOfferFields({
  values,
  errors,
  isMerchant,
  setValue,
}: PublishOfferFieldsProps) {
  const price = Number(values.price)
  const originalPrice = Number(values.originalPrice)
  const discount =
    isMerchant &&
    values.originalPrice !== '' &&
    Number.isFinite(originalPrice) &&
    originalPrice > price &&
    price >= 0
      ? Math.round((1 - price / originalPrice) * 100)
      : null

  return (
    <>
      <fieldset className={FIELDSET_CLASS}>
        <legend className={LEGEND_CLASS}>Le produit</legend>
        <TextField id="title" label="Nom du produit" value={values.title} error={errors.title} maxLength={120} placeholder="Ex. Pain du soir" onChange={(value) => setValue('title', value)} />
        <SelectField id="category" label="Catégorie" value={values.category} error={errors.category} options={categoryOptions} onChange={(value) => setValue('category', value)} />
        <TextField id="description" label="Description" value={values.description} error={errors.description} maxLength={2000} multiline placeholder="État, goût, conseils de conservation…" onChange={(value) => setValue('description', value)} />
      </fieldset>

      <fieldset className={FIELDSET_CLASS}>
        <legend className={LEGEND_CLASS}>Quantité et prix</legend>
        <div className="grid gap-x-6 sm:grid-cols-2">
          <NumberField id="quantityAvailable" label="Quantité disponible" min={1} value={values.quantityAvailable} error={errors.quantityAvailable} onChange={(value) => setValue('quantityAvailable', value)} />
          <NumberField id="price" label="Prix en Ariary (0 = don)" min={0} value={values.price} error={errors.price} onChange={(value) => setValue('price', value)} />
          {isMerchant && (
            <>
              <NumberField id="originalPrice" label="Prix initial (Ar, facultatif)" min={0} value={values.originalPrice} error={errors.originalPrice} onChange={(value) => setValue('originalPrice', value)} />
              {discount !== null && (
                <p role="status" className="self-end font-semibold text-leaf">
                  Badge affiché : -{discount}%
                </p>
              )}
            </>
          )}
        </div>
      </fieldset>

      <fieldset className={FIELDSET_CLASS}>
        <legend className={LEGEND_CLASS}>Retrait et DLC</legend>
        <div className="grid gap-x-6 sm:grid-cols-2">
          <TextField id="pickupDeadline" type="datetime-local" label="Retrait avant" value={values.pickupDeadline} error={errors.pickupDeadline} onChange={(value) => setValue('pickupDeadline', value)} />
          <TextField id="expirationDate" type="datetime-local" label="DLC" value={values.expirationDate} error={errors.expirationDate} onChange={(value) => setValue('expirationDate', value)} />
        </div>
        <TextField id="address" label="Adresse de retrait" value={values.address} error={errors.address} maxLength={255} onChange={(value) => setValue('address', value)} />
        <TextField id="quartier" label="Quartier" value={values.quartier} error={errors.quartier} maxLength={100} onChange={(value) => setValue('quartier', value)} />
      </fieldset>
    </>
  )
}
