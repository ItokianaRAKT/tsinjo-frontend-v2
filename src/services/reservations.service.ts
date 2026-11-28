import { z } from 'zod'
import { apiRequest } from '../lib/apiClient'
import {
  CreateReservationPayloadSchema,
  CreatedReservationSchema,
  ListReservationsParamsSchema,
  ReservationSchema,
  type CreateReservationPayload,
  type CreatedReservation,
  type ListReservationsParams,
  type Reservation,
} from '../schemas/reservation.schema'

const idOf = (id: string): string => encodeURIComponent(z.uuid().parse(id))

function queryOf(params: ListReservationsParams): string {
  const search = new URLSearchParams()
  const parsed = ListReservationsParamsSchema.parse(params)
  if (parsed.role !== undefined) search.set('role', parsed.role)
  if (parsed.status !== undefined) search.set('status', parsed.status)
  const query = search.toString()
  return query === '' ? '' : `?${query}`
}

export function createReservation(payload: CreateReservationPayload): Promise<CreatedReservation> {
  return apiRequest('/reservations', {
    method: 'POST',
    body: CreateReservationPayloadSchema.parse(payload),
    schema: CreatedReservationSchema,
  })
}

export function getMyReservations(params: ListReservationsParams = {}): Promise<Reservation[]> {
  return apiRequest(`/reservations/me${queryOf(params)}`, {
    schema: z.array(ReservationSchema),
  })
}

export function confirmPickup(id: string): Promise<Reservation> {
  return apiRequest(`/reservations/${idOf(id)}/confirm-pickup`, {
    method: 'PATCH',
    schema: ReservationSchema,
  })
}

export function cancelByBuyer(id: string): Promise<Reservation> {
  return apiRequest(`/reservations/${idOf(id)}/cancel-by-buyer`, {
    method: 'PATCH',
    schema: ReservationSchema,
  })
}

export function cancelByCreator(id: string): Promise<Reservation> {
  return apiRequest(`/reservations/${idOf(id)}/cancel-by-creator`, {
    method: 'PATCH',
    schema: ReservationSchema,
  })
}
