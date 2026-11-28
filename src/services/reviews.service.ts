import { z } from 'zod'
import { apiRequest } from '../lib/apiClient'
import {
  CreateReviewPayloadSchema,
  CreatedReviewSchema,
  ReplyReviewPayloadSchema,
  ReviewListSchema,
  ReviewReplySchema,
  ReviewVoteSchema,
  VoteReviewPayloadSchema,
  type CreateReviewPayload,
  type CreatedReview,
  type ReviewList,
  type ReviewReply,
  type ReviewVote,
} from '../schemas/review.schema'

const idOf = (id: string): string => encodeURIComponent(z.uuid().parse(id))

export function createReview(payload: CreateReviewPayload): Promise<CreatedReview> {
  return apiRequest('/reviews', {
    method: 'POST',
    body: CreateReviewPayloadSchema.parse(payload),
    schema: CreatedReviewSchema,
  })
}

export function getOfferReviews(offerId: string): Promise<ReviewList> {
  return apiRequest(`/reviews/offer/${idOf(offerId)}`, { schema: ReviewListSchema })
}

export function getMerchantReviews(merchantId: string): Promise<ReviewList> {
  return apiRequest(`/reviews/merchant/${idOf(merchantId)}`, { schema: ReviewListSchema })
}

export function replyToReview(id: string, content: string): Promise<ReviewReply> {
  return apiRequest(`/reviews/${idOf(id)}/reply`, {
    method: 'POST',
    body: ReplyReviewPayloadSchema.parse({ content }),
    schema: ReviewReplySchema,
  })
}

export function voteReview(id: string, isHelpful: boolean): Promise<ReviewVote> {
  return apiRequest(`/reviews/${idOf(id)}/vote`, {
    method: 'POST',
    body: VoteReviewPayloadSchema.parse({ isHelpful }),
    schema: ReviewVoteSchema,
  })
}
