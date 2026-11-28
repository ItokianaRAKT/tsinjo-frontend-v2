import { z } from 'zod'

export const ReportTargetTypeSchema = z.enum(['OFFER', 'REVIEW', 'USER'])
export type ReportTargetType = z.infer<typeof ReportTargetTypeSchema>

export const REPORT_REASON_VALUES = [
  'EXPIRED_PRODUCT',
  'FAKE_IMAGE',
  'SCAM_OR_NO_SHOW',
  'FREQUENT_CANCELLER',
  'INAPPROPRIATE',
  'OTHER',
] as const
export const ReportReasonSchema = z.enum(REPORT_REASON_VALUES)
export type ReportReason = z.infer<typeof ReportReasonSchema>

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  EXPIRED_PRODUCT: 'Produit périmé',
  FAKE_IMAGE: 'Photo trompeuse',
  SCAM_OR_NO_SHOW: 'Arnaque ou absence au retrait',
  FREQUENT_CANCELLER: 'Annulations répétées',
  INAPPROPRIATE: 'Contenu inapproprié',
  OTHER: 'Autre motif',
}

export const CreateReportPayloadSchema = z.strictObject({
  targetType: ReportTargetTypeSchema,
  targetId: z.uuid(),
  reason: ReportReasonSchema,
  details: z.string().trim().max(2000, '2000 caractères maximum.').optional(),
})
export type CreateReportPayload = z.infer<typeof CreateReportPayloadSchema>

export const CreatedReportSchema = z.object({ id: z.uuid() })
export type CreatedReport = z.infer<typeof CreatedReportSchema>
