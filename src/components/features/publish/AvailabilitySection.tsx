import { OFFER_PLACE_VALUES } from '../../../schemas'
import { todayISO } from '../../../lib/format'
import type { PublishField } from '../../../hooks/usePublishOfferForm'
import { SelectField, TextField } from '../../ui/FormControls'
import { FIELDSET_CLASS, LEGEND_CLASS, type PublishSectionProps } from './shared'

const placeOptions = OFFER_PLACE_VALUES.map((area) => ({ value: area, label: area }))
const today = todayISO()

/**
 * Section « Disponibilité et lieu » : date + heure de retrait séparées
 * (combinées à la soumission), quartier avec saisie libre, puis DLC facultative.
 */
export function AvailabilitySection({ values, errors, setValue }: PublishSectionProps) {
  const pick = (field: PublishField) => (value: string): void => setValue(field, value)

  return (
    <fieldset className={FIELDSET_CLASS}>
      <legend className={LEGEND_CLASS}>Disponibilité et lieu</legend>
      <div className="grid gap-x-6 sm:grid-cols-2">
        <TextField
          id="pickupDate"
          label="À récupérer avant (date)"
          type="date"
          min={today}
          value={values.pickupDate}
          error={errors.pickupDate}
          onChange={pick('pickupDate')}
        />
        <TextField
          id="pickupTime"
          label="À récupérer avant (heure)"
          type="time"
          value={values.pickupTime}
          error={errors.pickupTime}
          onChange={pick('pickupTime')}
        />
      </div>
      <SelectField
        id="place"
        label="Quartier"
        value={values.place}
        error={errors.place}
        options={placeOptions}
        onChange={pick('place')}
      />
      {values.place === 'Autre' && (
        <TextField
          id="placeCustom"
          label="Nom du quartier"
          value={values.placeCustom}
          error={errors.placeCustom}
          maxLength={40}
          placeholder="Ex. Tsaralalàna"
          onChange={pick('placeCustom')}
        />
      )}
      <TextField
        id="dlc"
        label="DLC (facultative)"
        type="date"
        min={today}
        value={values.dlc}
        error={errors.dlc}
        onChange={pick('dlc')}
      />
    </fieldset>
  )
}
