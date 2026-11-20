import { useState, type FormEvent } from 'react'
import type { CategoryId, OfferPlace, OfferUnit } from '../schemas'
import { pickupLabel, todayISO } from '../lib/format'
import { mapIssues, type ZodIssue } from '../lib/zodIssues'
import { useOfferStore, useUserStore, type OfferDraft } from '../store'

/** Valeurs brutes du formulaire de publication (chaînes saisies). */
export interface PublishFormValues {
  name: string
  description: string
  categoryId: string
  quantity: string
  unit: string
  /** Précision de l’unité si « Autre » est sélectionné. */
  unitCustom: string
  originalPrice: string
  price: string
  pickupDate: string
  pickupTime: string
  place: string
  /** Nom du quartier si « Autre » est sélectionné. */
  placeCustom: string
  dlc: string
}

/** Erreur par champ, plus la clé `form` pour les issues hors champs. */
export type PublishFormErrors = Partial<Record<keyof PublishFormValues | 'form', string>>

export type PublishField = keyof PublishFormValues

const EMPTY_VALUES: PublishFormValues = {
  name: '', description: '', categoryId: '', quantity: '', unit: '', unitCustom: '',
  originalPrice: '', price: '', place: '', placeCustom: '', dlc: '',
  pickupDate: todayISO(), pickupTime: '',
}

/**
 * Champ déduit → sa source : `tone` vient de la catégorie, donc une
 * catégorie invalide la rend invalide — l’erreur revient à « Catégorie ».
 */
const DERIVED_FIELD_ALIAS: Partial<Record<string, PublishField>> = { tone: 'categoryId' }

/**
 * Champ ciblé par une issue : le créneau `pickupUntil` combiné (date + heure)
 * vise la saisie restée vide, sinon la clé issue ou `form`.
 */
function fieldOf(issue: ZodIssue, pickup: PublishField | null): PublishField | 'form' {
  const [head] = issue.path
  if (head === 'pickupUntil') return pickup ?? 'form'
  const key = typeof head === 'string' ? DERIVED_FIELD_ALIAS[head] ?? head : null
  return key !== null && key in EMPTY_VALUES ? (key as PublishField) : 'form'
}

/** Saisie numérique → nombre (vide ou illisible : `NaN`, rejeté par Zod). */
function toInt(value: string): number {
  return value.trim() === '' ? Number.NaN : Number.parseInt(value, 10)
}

/**
 * Champ facultatif laissé vide → `undefined` (l’offre sera publiée sans
 * prix initial) ; une saisie illisible reste `NaN`, rejetée par Zod.
 */
function toOptionalInt(value: string): number | undefined {
  return value.trim() === '' ? undefined : Number.parseInt(value, 10)
}

/** Vide → `undefined` (facultatif sauf affinage « Autre » d’`OfferSchema`). */
function optionalText(value: string): string | undefined {
  return value.trim() === '' ? undefined : value
}

/**
 * Passe les valeurs au store : les sélecteurs encore vides (`''`) partent
 * tels quels, `publishOffer()` les rejette et leurs issues reviennent ici ;
 * date + heure de retrait sont combinées en un seul libellé.
 */
function toDraft(values: PublishFormValues, merchantId: string): OfferDraft {
  return {
    merchantId: merchantId.trim(),
    name: values.name.trim(),
    description: values.description.trim(),
    categoryId: values.categoryId as CategoryId,
    place: values.place as OfferPlace,
    placeCustom: optionalText(values.placeCustom),
    quantity: toInt(values.quantity),
    unit: values.unit as OfferUnit,
    unitCustom: optionalText(values.unitCustom),
    originalPrice: toOptionalInt(values.originalPrice),
    price: toInt(values.price),
    pickupUntil: pickupLabel(values.pickupDate, values.pickupTime),
    dlc: optionalText(values.dlc),
  }
}

export interface PublishOfferFormState {
  values: PublishFormValues
  errors: PublishFormErrors
  /** Nom de l’offre publiée avec succès (message de confirmation), sinon `null`. */
  success: string | null
  setValue: (field: PublishField, value: string) => void
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void
}

/** État du formulaire « Publier » : valeurs, erreurs Zod et soumission. */
export function usePublishOfferForm(): PublishOfferFormState {
  const merchantId = useUserStore((state) => state.profile.name)
  const publishOffer = useOfferStore((state) => state.publishOffer)
  const [values, setValues] = useState<PublishFormValues>(EMPTY_VALUES)
  const [errors, setErrors] = useState<PublishFormErrors>({})
  const [success, setSuccess] = useState<string | null>(null)

  const setValue = (field: PublishField, value: string): void => {
    setValues((previous) => ({ ...previous, [field]: value }))
    setErrors((previous) => {
      if (!(field in previous)) return previous
      const next = { ...previous }
      delete next[field]
      return next
    })
    setSuccess(null)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()
    const pickupField =
      values.pickupDate === '' ? 'pickupDate' : values.pickupTime === '' ? 'pickupTime' : null
    const result = publishOffer(toDraft(values, merchantId))

    if (!result.ok) {
      const nextErrors = mapIssues(result.error, (issue) => fieldOf(issue, pickupField))
      if (values.pickupDate === '') nextErrors.pickupDate = 'Choisissez une date de retrait.'
      if (values.pickupTime === '') nextErrors.pickupTime = 'Choisissez une heure de retrait.'
      setErrors(nextErrors)
      setSuccess(null)
      const firstField = Object.keys(nextErrors).find((key) => key !== 'form')
      if (firstField !== undefined) document.getElementById(firstField)?.focus()
      return
    }

    setErrors({})
    setValues(EMPTY_VALUES)
    setSuccess(result.offer.name)
  }

  return { values, errors, success, setValue, handleSubmit }
}
