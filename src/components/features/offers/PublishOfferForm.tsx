import { useEffect } from 'react'
import { usePublishOfferForm } from '../../../hooks/usePublishOfferForm'
import type { Shop } from '../../../schemas/merchant.schema'
import { FOOD_CATEGORY_LABELS, FOOD_CATEGORY_VALUES } from '../../../schemas/offer.schema'
import { FormField } from '../../ui/FormField'
import { Icon } from '../../ui/Icon'
import { OfferPhotosField } from './OfferPhotosField'

const DESCRIPTION_MAX = 2000

interface PublishOfferFormProps {
  shop: Shop
  isMerchant: boolean
  onPublished: () => void
}

/** Formulaire de publication (validation Zod → upload → `POST /offers`), mis en page selon la maquette. */
export function PublishOfferForm({ shop, isMerchant, onPublished }: PublishOfferFormProps) {
  const { values, errors, files, submitting, success, setValue, setFiles, handleSubmit } =
    usePublishOfferForm({ shop, isMerchant })
  // Champs dérivés de la boutique (coordonnées, quartier) : pas de saisie, erreur globale.
  const formError = errors.form ?? errors.latitude ?? errors.longitude ?? errors.quartier

  useEffect(() => {
    if (success !== null) onPublished()
  }, [success, onPublished])

  // Un seul champ date visible : retrait à 18 h, DLC à 23 h 59 le même jour.
  const setSaleDate = (date: string): void => {
    setValue('pickupDeadline', date === '' ? '' : `${date}T18:00`)
    setValue('expirationDate', date === '' ? '' : `${date}T23:59`)
  }

  return (
    <form className="publish-form" noValidate onSubmit={handleSubmit}>
      <div className="span-3">
        <FormField id="publish-title" label="Nom du produit *" error={errors.title}>
          {(control) => (
            <div className="input-shell">
              <input {...control} value={values.title} placeholder="Ex. Tomates locales" onChange={(event) => setValue('title', event.target.value)} />
            </div>
          )}
        </FormField>
      </div>
      <div className="span-3">
        <FormField id="publish-category" label="Catégorie *" error={errors.category}>
          {(control) => (
            <div className="input-shell">
              <select {...control} value={values.category} onChange={(event) => setValue('category', event.target.value)}>
                <option value="" disabled>
                  Sélectionner une catégorie
                </option>
                {FOOD_CATEGORY_VALUES.map((category) => (
                  <option key={category} value={category}>
                    {FOOD_CATEGORY_LABELS[category]}
                  </option>
                ))}
              </select>
            </div>
          )}
        </FormField>
      </div>

      <div className="span-4 publish-description">
        <FormField id="publish-description" label="Description" error={errors.description}>
          {(control) => (
            <textarea {...control} rows={3} maxLength={DESCRIPTION_MAX} value={values.description} placeholder="Décrivez votre produit…" onChange={(event) => setValue('description', event.target.value)} />
          )}
        </FormField>
        <em>
          {values.description.length} / {DESCRIPTION_MAX}
        </em>
      </div>
      <div className="span-2 publish-prices">
        <FormField id="publish-price" label="Prix *" error={errors.price}>
          {(control) => (
            <div className="input-shell">
              <i>Ar</i>
              <input {...control} type="number" min="0" step="1" inputMode="numeric" placeholder="Ex. 1 000" value={values.price} onChange={(event) => setValue('price', event.target.value)} />
            </div>
          )}
        </FormField>
        {isMerchant && (
          <FormField id="publish-original-price" label="Prix initial" error={errors.originalPrice}>
            {(control) => (
              <div className="input-shell">
                <i>Ar</i>
                <input {...control} type="number" min="0" step="1" inputMode="numeric" placeholder="Optionnel" value={values.originalPrice} onChange={(event) => setValue('originalPrice', event.target.value)} />
              </div>
            )}
          </FormField>
        )}
      </div>

      <div className="span-2">
        <FormField id="publish-quantity" label="Quantité disponible *" error={errors.quantityAvailable}>
          {(control) => (
            <div className="input-shell">
              <input {...control} type="number" min="1" step="1" inputMode="numeric" placeholder="Ex. 10" value={values.quantityAvailable} onChange={(event) => setValue('quantityAvailable', event.target.value)} />
            </div>
          )}
        </FormField>
      </div>
      <div className="span-2">
        <FormField id="publish-address" label="Lieu de vente *" error={errors.address}>
          {(control) => (
            <div className="input-shell">
              <Icon name="pin" />
              <input {...control} value={values.address} placeholder="Adresse de retrait" onChange={(event) => setValue('address', event.target.value)} />
            </div>
          )}
        </FormField>
      </div>
      <div className="span-2">
        <FormField id="publish-date" label="Disponible jusqu’au *" error={errors.pickupDeadline ?? errors.expirationDate}>
          {(control) => (
            <div className="input-shell">
              <Icon name="calendar" />
              <input {...control} type="date" value={values.pickupDeadline.slice(0, 10)} onChange={(event) => setSaleDate(event.target.value)} />
            </div>
          )}
        </FormField>
      </div>

      <div className="span-6 publish-foot">
        <OfferPhotosField files={files} onChange={setFiles} error={errors.images} />
        <button type="submit" className="button publish-submit" disabled={submitting}>
          <span>{submitting ? 'Publication…' : 'Publier mon offre'}</span>
          <Icon name="arrow" />
        </button>
      </div>

      {success !== null && (
        <p role="status" className="span-6 publish-success">
          <Icon name="check" /> Offre « {success} » publiée !
        </p>
      )}
      {formError !== undefined && (
        <p role="alert" className="span-6 publish-error">
          {formError}
        </p>
      )}
    </form>
  )
}
