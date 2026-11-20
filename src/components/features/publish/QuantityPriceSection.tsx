import { OFFER_UNIT_VALUES } from '../../../schemas'
import type { PublishField } from '../../../hooks/usePublishOfferForm'
import { NumberField, SelectField, TextField } from '../../ui/FormControls'
import { FIELDSET_CLASS, LEGEND_CLASS, type PublishSectionProps } from './shared'

const unitOptions = OFFER_UNIT_VALUES.map((unit) => ({ value: unit, label: unit }))

/** Section « Quantité et prix » + précision d’unité quand « Autre » est choisi. */
export function QuantityPriceSection({ values, errors, setValue }: PublishSectionProps) {
  const pick = (field: PublishField) => (value: string): void => setValue(field, value)

  return (
    <fieldset className={FIELDSET_CLASS}>
      <legend className={LEGEND_CLASS}>Quantité et prix</legend>
      <div className="grid gap-x-6 sm:grid-cols-2">
        <NumberField
          id="quantity"
          label="Quantité"
          min={1}
          value={values.quantity}
          error={errors.quantity}
          onChange={pick('quantity')}
        />
        <SelectField
          id="unit"
          label="Unité"
          value={values.unit}
          error={errors.unit}
          options={unitOptions}
          onChange={pick('unit')}
        />
        {values.unit === 'Autre' && (
          <TextField
            id="unitCustom"
            label="Précisez l’unité"
            value={values.unitCustom}
            error={errors.unitCustom}
            maxLength={30}
            placeholder="Ex. barquette"
            onChange={pick('unitCustom')}
          />
        )}
        <NumberField
          id="originalPrice"
          label="Prix initial (Ar) (facultatif)"
          min={1}
          value={values.originalPrice}
          error={errors.originalPrice}
          onChange={pick('originalPrice')}
        />
        <NumberField
          id="price"
          label="Prix réduit (Ar)"
          min={1}
          value={values.price}
          error={errors.price}
          onChange={pick('price')}
        />
      </div>
    </fieldset>
  )
}
