import { z } from 'zod'

export const ReviewTargetTypeSchema = z.enum(['OFFER', 'MERCHANT'])
export type ReviewTargetType = z.infer<typeof ReviewTargetTypeSchema>

export const ReviewAuthorSchema = z.strictObject({
  id: z.uuid(),
  fullName: z.string(),
})
export type ReviewAuthor = z.infer<typeof ReviewAuthorSchema>

export const ReviewReplySchema = z.strictObject({
  id: z.uuid(),
  reviewId: z.uuid(),
  authorId: z.uuid(),
  content: z.string(),
  createdAt: z.iso.datetime(),
})
export type ReviewReply = z.infer<typeof ReviewReplySchema>

/** Avis listé par `GET /reviews/...`, déjà trié par pertinence côté backend. */
export const ReviewItemSchema = z.strictObject({
  id: z.uuid(),
  author: ReviewAuthorSchema,
  rating: z.number().int().min(1).max(5),
  comment: z.string().nullable(),
  reply: ReviewReplySchema.nullable(),
  helpfulCount: z.number().int(),
  unhelpfulCount: z.number().int(),
  userVote: z.boolean().nullable(),
  createdAt: z.iso.datetime(),
})
export type ReviewItem = z.infer<typeof ReviewItemSchema>

export const ReviewListSchema = z.strictObject({
  items: z.array(ReviewItemSchema),
  total: z.number().int(),
  page: z.number().int(),
  limit: z.number().int(),
})
export type ReviewList = z.infer<typeof ReviewListSchema>

export const CreateReviewPayloadSchema = z.strictObject({
  reservationId: z.uuid(),
  rating: z.number().int().min(1, 'Note minimale : 1.').max(5, 'Note maximale : 5.'),
  comment: z.string().trim().max(2000, '2000 caractères maximum.').optional(),
  targetType: ReviewTargetTypeSchema,
})
export type CreateReviewPayload = z.infer<typeof CreateReviewPayloadSchema>

export const ReplyReviewPayloadSchema = z.strictObject({
  content: z.string().trim().min(1, 'Réponse requise.').max(1000, '1000 caractères maximum.'),
})
export type ReplyReviewPayload = z.infer<typeof ReplyReviewPayloadSchema>

export const VoteReviewPayloadSchema = z.strictObject({ isHelpful: z.boolean() })
export type VoteReviewPayload = z.infer<typeof VoteReviewPayloadSchema>

export const CreatedReviewSchema = z.object({ id: z.uuid() })
export type CreatedReview = z.infer<typeof CreatedReviewSchema>

export const ReviewVoteSchema = z.strictObject({
  id: z.uuid(),
  reviewId: z.uuid(),
  userId: z.uuid(),
  isHelpful: z.boolean(),
})
export type ReviewVote = z.infer<typeof ReviewVoteSchema>
