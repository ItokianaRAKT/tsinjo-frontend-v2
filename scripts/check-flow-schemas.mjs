import assert from 'node:assert/strict'
import { reservationDraftSchema } from '../src/schemas/reservation.schema.ts'
import { CreateReviewPayloadSchema } from '../src/schemas/review.schema.ts'
import { CreateReportPayloadSchema } from '../src/schemas/report.schema.ts'

const deadline = new Date(Date.now() + 3_600_000).toISOString()
const offer = { quantityAvailable: 2, pickupDeadline: deadline }
const schema = reservationDraftSchema(offer)

const valid = schema.parse({
  quantity: '2',
  estimatedPickupTime: new Date(Date.now() + 600_000).toISOString(),
})
assert.equal(valid.quantity, 2)
assert.equal(valid.estimatedPickupTime.endsWith('Z'), true)

for (const bad of [
  { quantity: '3', estimatedPickupTime: new Date(Date.now() + 600_000).toISOString() },
  { quantity: '1', estimatedPickupTime: new Date(Date.now() - 60_000).toISOString() },
  { quantity: '1', estimatedPickupTime: new Date(Date.now() + 7_200_000).toISOString() },
]) {
  assert.equal(schema.safeParse(bad).success, false)
}

const reservationId = '8f3e4b1a-1234-4abc-8def-0123456789ab'
const review = CreateReviewPayloadSchema.parse({
  reservationId,
  rating: 5,
  targetType: 'OFFER',
})
assert.equal(review.comment, undefined)
assert.equal(CreateReviewPayloadSchema.safeParse({ ...review, rating: 6 }).success, false)

const report = CreateReportPayloadSchema.parse({
  targetType: 'REVIEW',
  targetId: reservationId,
  reason: 'SCAM_OR_NO_SHOW',
})
assert.equal(report.details, undefined)
assert.equal(
  CreateReportPayloadSchema.safeParse({ ...report, reason: 'UNKNOWN' }).success,
  false,
)

console.log('✅ Schémas réservation/avis/signalement : quantité, heure, bornes et motifs OK')
