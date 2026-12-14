import assert from 'node:assert/strict'
import {
  PublishOfferFieldsSchema,
  UploadOfferImagesResponseSchema,
} from '../src/schemas/publish.schema.ts'

// Dates relatives au lancement : des valeurs figées expirent et font échouer le test.
const inDays = (days) => {
  const date = new Date(Date.now() + days * 24 * 60 * 60 * 1000)
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

const base = {
  title: 'Pain du soir',
  description: 'Pain de la journée.',
  category: 'BOULANGERIE',
  price: '0',
  originalPrice: '',
  quantityAvailable: '2',
  address: 'Analakely',
  quartier: 'Analakely',
  latitude: '-18.9',
  longitude: '47.5',
  expirationDate: inDays(2),
  pickupDeadline: inDays(1),
}

const valid = PublishOfferFieldsSchema.parse(base)
assert.equal(valid.price, 0)
assert.equal(valid.originalPrice, undefined)
assert.equal(valid.expirationDate.endsWith('Z'), true)

const reversed = PublishOfferFieldsSchema.safeParse({
  ...base,
  pickupDeadline: inDays(3),
})
assert.equal(reversed.success, false)
if (!reversed.success) {
  assert.ok(
    reversed.error.issues.some((issue) =>
      issue.message.includes('strictement antérieure à la DLC'),
    ),
    'message français sur pickupDeadline',
  )
}

const past = PublishOfferFieldsSchema.safeParse({
  ...base,
  pickupDeadline: '2020-01-01T12:00',
})
assert.equal(past.success, false)

const uploaded = UploadOfferImagesResponseSchema.safeParse({
  urls: ['/uploads/offers/8f3e4b1a-1234-4abc-8def-0123456789ab.jpg'],
})
assert.equal(uploaded.success, true)

const forged = UploadOfferImagesResponseSchema.safeParse({ urls: ['javascript:alert(1)'] })
assert.equal(forged.success, false)

console.log('✅ Schémas publication : dates, prix don et URLs upload OK')
