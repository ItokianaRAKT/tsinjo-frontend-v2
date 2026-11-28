import { apiRequest } from '../lib/apiClient'
import { MessageResponseSchema } from '../schemas/auth.schema'
import {
  UpdateProfilePayloadSchema,
  UserSchema,
  type UpdateProfilePayload,
  type User,
} from '../schemas/user.schema'
import { useAuthStore } from '../store/useAuthStore'

/** `PATCH /users/me` : met à jour le profil et la session locale. */
export async function updateProfile(payload: UpdateProfilePayload): Promise<User> {
  const user = await apiRequest('/users/me', {
    method: 'PATCH',
    body: UpdateProfilePayloadSchema.parse(payload),
    schema: UserSchema,
  })
  useAuthStore.getState().setUser(user)
  return user
}

/** `DELETE /users/me` : suppression douce, puis purge de la session locale. */
export async function deleteAccount(): Promise<void> {
  await apiRequest('/users/me', { method: 'DELETE', schema: MessageResponseSchema })
  useAuthStore.getState().clearAuth()
}
