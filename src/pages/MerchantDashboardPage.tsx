import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CoralBurst, LeafMark } from '../components/figma/MakeUI'
import { MerchantShopForm } from '../components/features/MerchantShopForm'
import { Icon } from '../components/ui/Icon'
import { useMyShop } from '../hooks/useMyShop'
import { usePublishOfferForm } from '../hooks/usePublishOfferForm'
import { FOOD_CATEGORY_LABELS, FOOD_CATEGORY_VALUES } from '../schemas/offer.schema'
import type { Shop } from '../schemas/merchant.schema'
import { useAuthStore } from '../store/useAuthStore'

const MAX_QUANTITY = 99

interface PublishFormProps {
  shop: Shop
  isMerchant: boolean
}

/** Formulaire « Publier un produit » de la maquette, branché sur l'API. */
function MakePublishForm({ shop, isMerchant }: PublishFormProps) {
  const {
    values, errors, submitting, success, setValue, setFiles, handleSubmit,
  } = usePublishOfferForm({ shop, isMerchant })
  const [preview, setPreview] = useState<string | null>(null)

  const chooseFiles = (next: File[]): void => {
    setPreview((previous) => {
      if (previous !== null) URL.revokeObjectURL(previous)
      const first = next.at(0)
      return first === undefined ? null : URL.createObjectURL(first)
    })
    setFiles(next)
  }

  // Un seul champ date visible : retrait à 18 h, DLC à 23 h 59 le même jour.
  const setSaleDate = (date: string): void => {
    setValue('pickupDeadline', date === '' ? '' : `${date}T18:00`)
    setValue('expirationDate', date === '' ? '' : `${date}T23:59`)
  }

  const quantity = Number(values.quantityAvailable)
  const setQuantity = (next: number): void => {
    setValue('quantityAvailable', String(Math.min(MAX_QUANTITY, Math.max(1, next))))
  }

  return (
    <form className="merchant-form frame" noValidate onSubmit={handleSubmit}>
      <div className="merchant-left">
        <label
          className={`photo-dropzone ${preview !== null ? 'has-photo' : ''}`}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault()
            chooseFiles(Array.from(event.dataTransfer.files))
          }}
        >
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => chooseFiles(Array.from(event.target.files ?? []))}
          />
          {preview !== null ? (
            <img src={preview} alt="Aperçu du produit" />
          ) : (
            <>
              <span className="upload-icon">
                <Icon name="gallery" />
                <b><Icon name="plus" /></b>
              </span>
              <strong>Ajouter une photo</strong>
              <small>Glissez-déposez ou cliquez pour sélectionner</small>
            </>
          )}
        </label>
        <p className="file-hint">JPG, PNG, WebP · Max 5 Mo · 1 à 5 photos</p>

        <label className="form-field">
          <span>
            Date limite de vente <b>*</b>
          </span>
          <div className="input-shell">
            <Icon name="calendar" />
            <input
              type="date"
              required
              value={values.pickupDeadline.slice(0, 10)}
              onChange={(event) => setSaleDate(event.target.value)}
            />
          </div>
        </label>

        <label className="form-field">
          <span>
            Lieu de retrait <b>*</b>
          </span>
          <div className="input-shell">
            <Icon name="apple" />
            <input
              type="text"
              placeholder="Votre ville ou quartier"
              required
              value={values.address}
              onChange={(event) => setValue('address', event.target.value)}
            />
            <i>⌾</i>
          </div>
        </label>
      </div>

      <div className="merchant-fields">
        <label className="form-field">
          <span>
            Nom du produit <b>*</b>
          </span>
          <div className="input-shell">
            <input
              type="text"
              required
              placeholder="Ex : Pain artisanal, Tomates cerises..."
              value={values.title}
              onChange={(event) => setValue('title', event.target.value)}
            />
          </div>
        </label>

        <label className="form-field">
          <span>
            Catégorie <b>*</b>
          </span>
          <div className="input-shell">
            <Icon name="heart" />
            <select
              required
              value={values.category}
              onChange={(event) => setValue('category', event.target.value)}
            >
              <option value="" disabled>
                Choisir une catégorie
              </option>
              {FOOD_CATEGORY_VALUES.map((category) => (
                <option key={category} value={category}>
                  {FOOD_CATEGORY_LABELS[category]}
                </option>
              ))}
            </select>
          </div>
        </label>

        <div className="form-field">
          <span>
            Prix Tsinjo <b>*</b>
          </span>
          <div className="price-fields">
            <div className="input-shell">
              <input
                type="number"
                min="0"
                step="1"
                required
                placeholder="Ex : 1500"
                value={values.price}
                onChange={(event) => setValue('price', event.target.value)}
              />
              <i>Ar</i>
            </div>
            <div className="input-shell">
              <input
                type="number"
                min="0"
                step="1"
                placeholder="Prix initial (optionnel)"
                value={values.originalPrice}
                onChange={(event) => setValue('originalPrice', event.target.value)}
              />
              <i>Ar</i>
            </div>
          </div>
        </div>

        <div className="form-field">
          <span>
            Quantité disponible <b>*</b>
          </span>
          <div className="quantity-row">
            <div className="quantity-control">
              <button type="button" onClick={() => setQuantity(quantity - 1)}>
                −
              </button>
              <strong>{values.quantityAvailable || '1'}</strong>
              <button type="button" onClick={() => setQuantity(quantity + 1)}>
                <Icon name="plus" />
              </button>
            </div>
            <div className="input-shell">
              <select aria-label="Unité">
                <option>Pièce(s)</option>
                <option>Kilogramme(s)</option>
                <option>Lot(s)</option>
              </select>
            </div>
          </div>
        </div>

        <label className="form-field">
          <span>Description</span>
          <textarea
            placeholder="Décrivez votre produit (qualité, particularités...)"
            value={values.description}
            onChange={(event) => setValue('description', event.target.value)}
          />
        </label>
      </div>

      <div className="merchant-form-footer">
        <p>
          <Icon name="heart" /> En publiant ce produit, vous contribuez à lutter contre le gaspillage
          alimentaire !
        </p>
        <button
          type="submit"
          className={`publish-button ${success !== null ? 'published' : ''}`}
          disabled={submitting}
        >
          {submitting
            ? 'Publication…'
            : success !== null
              ? <>Produit publié ! <Icon name="check" /></>
              : <>Publier mon produit <Icon name="arrow" /></>}
        </button>
      </div>

      {success !== null && (
        <p role="status" className="publish-status">
          Offre « {success} » publiée !
        </p>
      )}
      {Object.entries(errors).map(([field, message]) =>
        message === undefined ? null : (
          <p key={field} role="alert" className="publish-error">
            {message}
          </p>
        ),
      )}
    </form>
  )
}

/** Route `/merchant` : publication d'offre dans le design de la maquette. */
export function MerchantDashboardPage() {
  const user = useAuthStore((state) => state.user)
  const { shop, loading, error, reload } = useMyShop()

  return (
    <div className="merchant-page">
      <section className="merchant-hero frame">
        <div className="merchant-hero-copy">
          <Link className="back-link" to="/">
            <Icon name="back" /> Retour
          </Link>
          <h1>
            Publier un <span>produit</span> <LeafMark />
          </h1>
          <p>Donnez une seconde vie à vos invendus !</p>
        </div>
        <div className="merchant-hero-image">
          <img
            src="/assets/reservations-hero.jpg"
            alt="Produits frais proposés par un commerçant"
          />
          <CoralBurst />
        </div>
      </section>

      <section className="frame">
        {user === null ? (
          <p>
            Connectez-vous pour publier une offre.{' '}
            <Link to="/login" className="font-semibold underline">
              Se connecter
            </Link>
          </p>
        ) : error !== null ? (
          <p role="alert" className="font-semibold text-warn">
            {error}
          </p>
        ) : loading ? (
          <p>Chargement de votre boutique…</p>
        ) : shop === null ? (
          <MerchantShopForm key="new" shop={null} onSaved={reload} />
        ) : (
          <MakePublishForm shop={shop} isMerchant={user.role === 'MERCHANT'} />
        )}
      </section>
    </div>
  )
}
