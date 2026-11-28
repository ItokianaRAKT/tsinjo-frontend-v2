import { useEffect, useRef, useState, type FormEvent } from 'react'
import { z } from 'zod'
import { ApiError } from '../lib/apiError'
import { mapIssues } from '../lib/zodIssues'
import type { Shop } from '../schemas/merchant.schema'
import {
  PublishOfferFieldsSchema,
  PublishOfferPayloadSchema,
  type PublishOfferPayload,
} from '../schemas/publish.schema'
import { createOffer } from '../services/offers.service'
import { uploadOfferImages, validateOfferImages } from '../services/uploads.service'

/** Valeurs brutes du formulaire (toutes les saisies sont des chaînes). */
export interface PublishFormValues {
  title: string
  description: string
  category: string
  price: string
  originalPrice: string
  quantityAvailable: string
  address: string
  quartier: string
  latitude: string
  longitude: string
  expirationDate: string
  pickupDeadline: string
}

type PublishField = keyof PublishFormValues
export type PublishFormErrors = Partial<Record<PublishField | 'images' | 'form', string>>

interface PublishOfferFormOptions {
  shop: Shop | null
  isMerchant: boolean
}

const EMPTY: PublishFormValues = {
  title: '', description: '', category: '', price: '', originalPrice: '',
  quantityAvailable: '', address: '', quartier: '', latitude: '', longitude: '',
  expirationDate: '', pickupDeadline: '',
}

const fromShop = (shop: Shop | null): PublishFormValues =>
  shop === null
    ? EMPTY
    : {
        ...EMPTY,
        address: shop.address,
        quartier: shop.quartier,
        latitude: String(shop.latitude),
        longitude: String(shop.longitude),
      }

function fieldOf(issue: z.ZodError['issues'][number]): PublishField | 'images' | 'form' {
  const [head] = issue.path
  if (head === 'images' || head === 'urls') return 'images'
  if (typeof head === 'string' && head in EMPTY) return head as PublishField
  return 'form'
}

export interface PublishOfferFormState {
  values: PublishFormValues
  errors: PublishFormErrors
  files: File[]
  submitting: boolean
  success: string | null
  setValue: (field: PublishField, value: string) => void
  setFiles: (files: File[]) => void
  handleSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>
}

/** Formulaire réel : validation Zod → upload → `POST /offers`. */
export function usePublishOfferForm({
  shop,
  isMerchant,
}: PublishOfferFormOptions): PublishOfferFormState {
  const [values, setValues] = useState<PublishFormValues>(() => fromShop(shop))
  const [files, setFilesState] = useState<File[]>([])
  const [errors, setErrors] = useState<PublishFormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)
  const prefilled = useRef(false)

  useEffect(() => {
    if (shop === null || prefilled.current) return
    prefilled.current = true
    setValues((previous) => ({ ...previous, ...fromShop(shop) }))
  }, [shop])

  const setValue = (field: PublishField, value: string): void => {
    setValues((previous) => ({ ...previous, [field]: value }))
    setErrors((previous) => {
      if (previous[field] === undefined) return previous
      const next = { ...previous }
      delete next[field]
      return next
    })
    setSuccess(null)
  }

  const setFiles = (next: File[]): void => {
    setFilesState(next)
    setErrors((previous) => {
      if (previous.images === undefined) return previous
      const copy = { ...previous }
      delete copy.images
      return copy
    })
    setSuccess(null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    setErrors({})
    setSuccess(null)

    const fileError = validateOfferImages(files)
    if (fileError !== null) {
      setErrors({ images: fileError })
      return
    }
    const parsed = PublishOfferFieldsSchema.safeParse(values)
    if (!parsed.success) {
      setErrors(mapIssues(parsed.error, fieldOf))
      return
    }

    setSubmitting(true)
    try {
      const { urls } = await uploadOfferImages(files)
      const payload: PublishOfferPayload = {
        ...parsed.data,
        description: parsed.data.description || undefined,
        quartier: parsed.data.quartier || undefined,
        originalPrice: isMerchant ? parsed.data.originalPrice : undefined,
        images: urls.map((url, index) => ({ url, isMain: index === 0 })),
      }
      PublishOfferPayloadSchema.parse(payload)
      const offer = await createOffer(payload)
      setSuccess(offer.title)
      setFilesState([])
      setValues(fromShop(shop))
    } catch (cause) {
      if (cause instanceof z.ZodError) {
        setErrors(mapIssues(cause, fieldOf))
      } else {
        setErrors({ form: cause instanceof ApiError ? cause.message : 'Publication impossible.' })
      }
    } finally {
      setSubmitting(false)
    }
  }

  return { values, errors, files, submitting, success, setValue, setFiles, handleSubmit }
}
