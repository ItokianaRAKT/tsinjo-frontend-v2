import type { Shop } from '../../schemas/merchant.schema'
import { usePublishOfferForm } from '../../hooks/usePublishOfferForm'
import { Icon } from '../ui/Icon'
import { LocationPickerMap } from './LocationPickerMap'
import { OfferPhotoPicker } from './OfferPhotoPicker'
import { PublishOfferFields } from './PublishOfferFields'

const SUBMIT_CLASS =
  'inline-flex cursor-pointer items-center gap-2 rounded-full border-0 bg-ink px-6 py-3.5 font-semibold text-paper transition-colors hover:bg-leaf disabled:cursor-not-allowed disabled:opacity-60'

interface PublishOfferFormProps {
  shop: Shop | null
  isMerchant: boolean
}

/** Publication réelle : photos uploadées puis offre envoyée à `POST /offers`. */
export function PublishOfferForm({ shop, isMerchant }: PublishOfferFormProps) {
  const {
    values, errors, files, submitting, success, setValue, setFiles, handleSubmit,
  } = usePublishOfferForm({ shop, isMerchant })

  const latitudeValue = Number(values.latitude)
  const longitudeValue = Number(values.longitude)
  const latitude = values.latitude.trim() === '' || !Number.isFinite(latitudeValue) ? null : latitudeValue
  const longitude = values.longitude.trim() === '' || !Number.isFinite(longitudeValue) ? null : longitudeValue

  return (
    <form id="publish-form" noValidate onSubmit={handleSubmit} className="scroll-mt-24">
      <PublishOfferFields
        values={values}
        errors={errors}
        isMerchant={isMerchant}
        setValue={setValue}
      />

      <fieldset className="mb-9 border-0 p-0">
        <legend className="mb-4 font-serif text-[1.5rem] font-bold">Photos</legend>
        <OfferPhotoPicker files={files} error={errors.images} onChange={setFiles} />
      </fieldset>

      <fieldset className="mb-9 border-0 p-0">
        <legend className="mb-4 font-serif text-[1.5rem] font-bold">Position de retrait</legend>
        <LocationPickerMap
          latitude={latitude}
          longitude={longitude}
          onChange={(lat, lng) => {
            setValue('latitude', String(lat))
            setValue('longitude', String(lng))
          }}
        />
      </fieldset>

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
          Offre « {success} » publiée !
        </p>
      )}

      <button type="submit" disabled={submitting} className={SUBMIT_CLASS}>
        {submitting ? 'Publication…' : 'Publier l’offre'}
        <Icon name="arrow" />
      </button>
    </form>
  )
}
