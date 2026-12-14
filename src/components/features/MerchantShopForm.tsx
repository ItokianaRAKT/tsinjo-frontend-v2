import { useState, type FormEvent } from 'react'
import { ApiError } from '../../lib/apiError'
import { mapIssues } from '../../lib/zodIssues'
import { CreateShopPayloadSchema, type Shop } from '../../schemas/merchant.schema'
import { createMerchant, updateMyMerchant } from '../../services/merchants.service'
import { useAuthStore } from '../../store/useAuthStore'
import { LocationPickerMap } from './LocationPickerMap'
import { NumberField, TextField } from '../ui/FormControls'
import { Icon } from '../ui/Icon'

interface ShopFormValues {
  businessName: string
  description: string
  address: string
  quartier: string
  latitude: string
  longitude: string
}

interface MerchantShopFormProps {
  shop: Shop | null
  onSaved: () => Promise<void>
}

const EMPTY: ShopFormValues = {
  businessName: '', description: '', address: '', quartier: '', latitude: '', longitude: '',
}

const fromShop = (shop: Shop | null): ShopFormValues =>
  shop === null
    ? EMPTY
    : {
        businessName: shop.businessName,
        description: shop.description ?? '',
        address: shop.address,
        quartier: shop.quartier,
        latitude: String(shop.latitude),
        longitude: String(shop.longitude),
      }

function coordinate(value: string): number | null {
  const parsed = Number(value)
  return value.trim() === '' || !Number.isFinite(parsed) ? null : parsed
}

const SUBMIT_CLASS =
  'inline-flex cursor-pointer items-center gap-2 rounded-full border-0 bg-ink px-6 py-3.5 font-semibold text-paper transition-colors hover:bg-leaf disabled:cursor-not-allowed disabled:opacity-60'

/** Création ou édition de la boutique, avec choix GPS sur mini-carte. */
export function MerchantShopForm({ shop, onSaved }: MerchantShopFormProps) {
  const [values, setValues] = useState<ShopFormValues>(() => fromShop(shop))
  const [errors, setErrors] = useState<Partial<Record<keyof ShopFormValues | 'form', string>>>({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const set = (field: keyof ShopFormValues) => (value: string): void => {
    setValues((previous) => ({ ...previous, [field]: value }))
    setSaved(false)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    setErrors({})
    setSaved(false)

    const parsed = CreateShopPayloadSchema.safeParse({
      ...values,
      description: values.description || undefined,
      latitude: coordinate(values.latitude),
      longitude: coordinate(values.longitude),
    })
    if (!parsed.success) {
      setErrors(
        mapIssues(parsed.error, (issue) => {
          const [head] = issue.path
          return typeof head === 'string' && head in EMPTY
            ? (head as keyof ShopFormValues)
            : 'form'
        }),
      )
      return
    }

    setSaving(true)
    try {
      if (shop === null) {
        await createMerchant(parsed.data)
        await useAuthStore.getState().fetchMe()
      } else {
        await updateMyMerchant(parsed.data)
      }
      await onSaved()
      setSaved(true)
    } catch (cause) {
      setErrors({ form: cause instanceof ApiError ? cause.message : 'Enregistrement impossible.' })
    } finally {
      setSaving(false)
    }
  }

  const latitude = coordinate(values.latitude)
  const longitude = coordinate(values.longitude)

  return (
    <form noValidate onSubmit={handleSubmit} className="grid content-start">
      <h2 className="text-h2">{shop === null ? 'Créer ma boutique' : 'Modifier ma boutique'}</h2>
      <span aria-hidden="true" className="mt-3 mb-6 block h-[3px] w-10 bg-lime" />

      <TextField id="businessName" label="Nom de la boutique" value={values.businessName} error={errors.businessName} maxLength={100} onChange={set('businessName')} />
      <TextField id="description" label="Description" value={values.description} error={errors.description} maxLength={1000} multiline onChange={set('description')} />
      <TextField id="address" label="Adresse" value={values.address} error={errors.address} maxLength={255} onChange={set('address')} />
      <TextField id="quartier" label="Quartier" value={values.quartier} error={errors.quartier} maxLength={100} onChange={set('quartier')} />

      <p className="mb-2 text-[0.92rem] font-semibold">Position du point de retrait</p>
      <LocationPickerMap
        latitude={latitude}
        longitude={longitude}
        onChange={(lat, lng) => {
          setValues((previous) => ({ ...previous, latitude: String(lat), longitude: String(lng) }))
          setSaved(false)
        }}
      />
      <div className="mt-4 grid gap-x-6 sm:grid-cols-2">
        <NumberField id="latitude" label="Latitude" min={-90} value={values.latitude} error={errors.latitude} onChange={set('latitude')} />
        <NumberField id="longitude" label="Longitude" min={-180} value={values.longitude} error={errors.longitude} onChange={set('longitude')} />
      </div>

      {errors.form !== undefined && <p role="alert" className="mt-4 font-semibold text-danger">{errors.form}</p>}
      {saved && (
        <p role="status" className="mt-4 flex items-center gap-2 font-semibold text-leaf">
          <Icon name="check" />
          Boutique enregistrée.
        </p>
      )}

      <button type="submit" disabled={saving} className={`mt-8 ${SUBMIT_CLASS}`}>
        {saving ? 'Enregistrement…' : shop === null ? 'Créer ma boutique' : 'Enregistrer les modifications'}
      </button>
    </form>
  )
}
