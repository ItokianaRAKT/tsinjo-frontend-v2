import { apiRequest } from '../lib/apiClient'
import {
  UploadOfferImagesResponseSchema,
  type UploadOfferImagesResponse,
} from '../schemas/publish.schema'

export const OFFER_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const
export const MAX_OFFER_IMAGE_SIZE = 5 * 1024 * 1024
export const MAX_OFFER_IMAGES = 5

/** Contrôle client des photos avant tout appel réseau. */
export function validateOfferImages(files: readonly File[]): string | null {
  if (files.length < 1) return 'Ajoutez au moins une photo.'
  if (files.length > MAX_OFFER_IMAGES) return '5 photos maximum.'
  for (const file of files) {
    if (!OFFER_IMAGE_TYPES.some((type) => type === file.type)) {
      return 'Formats acceptés : JPEG, PNG ou WebP.'
    }
    if (file.size > MAX_OFFER_IMAGE_SIZE) return 'Chaque photo doit faire 5 Mo maximum.'
  }
  return null
}

/** `POST /uploads/offer-images` (multipart) : URLs validées par Zod. */
export function uploadOfferImages(files: File[]): Promise<UploadOfferImagesResponse> {
  const body = new FormData()
  for (const file of files) body.append('files', file)
  return apiRequest('/uploads/offer-images', {
    method: 'POST',
    body,
    schema: UploadOfferImagesResponseSchema,
  })
}
