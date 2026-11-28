import { apiRequest } from '../lib/apiClient'
import {
  CreateReportPayloadSchema,
  CreatedReportSchema,
  type CreateReportPayload,
  type CreatedReport,
} from '../schemas/report.schema'

export function createReport(payload: CreateReportPayload): Promise<CreatedReport> {
  return apiRequest('/reports', {
    method: 'POST',
    body: CreateReportPayloadSchema.parse(payload),
    schema: CreatedReportSchema,
  })
}
