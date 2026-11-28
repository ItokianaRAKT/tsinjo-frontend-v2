import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { apiRequest } from '../lib/apiClient'
import {
  AuthTokensResponseSchema,
  MessageResponseSchema,
  type AuthTokensResponse,
  type LoginPayload,
  type RegisterPayload,
  type VerifyPhonePayload,
} from '../schemas/auth.schema'
import { UserSchema, type User } from '../schemas/user.schema'

interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  /** `POST /auth/register` : crée le compte et déclenche l'envoi du code SMS. */
  register: (payload: RegisterPayload) => Promise<User>
  /** Webhook SMS du backend (simulation dev depuis l'écran de vérification). */
  verifyPhone: (payload: VerifyPhonePayload) => Promise<void>
  /** `POST /auth/login` puis `GET /users/me`. */
  login: (payload: LoginPayload) => Promise<void>
  fetchMe: () => Promise<User>
  /** `POST /auth/logout` puis purge locale (toujours effectuée). */
  logout: () => Promise<void>
  setTokens: (tokens: AuthTokensResponse) => void
  setUser: (user: User) => void
  clearAuth: () => void
}

const EMPTY_SESSION = { user: null, accessToken: null, refreshToken: null } as const

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      ...EMPTY_SESSION,

      register: async (payload) => {
        const user = await apiRequest('/auth/register', {
          method: 'POST',
          body: payload,
          schema: UserSchema,
          auth: false,
        })
        return user
      },

      verifyPhone: async (payload) => {
        const secret = import.meta.env.VITE_SMS_WEBHOOK_SECRET
        await apiRequest('/auth/verify-phone-webhook', {
          method: 'POST',
          body: payload,
          schema: MessageResponseSchema,
          auth: false,
          headers: secret ? { 'x-webhook-secret': secret } : {},
        })
      },

      login: async (payload) => {
        const tokens = await apiRequest('/auth/login', {
          method: 'POST',
          body: payload,
          schema: AuthTokensResponseSchema,
          auth: false,
        })
        set(tokens)
        await get().fetchMe()
      },

      fetchMe: async () => {
        const user = await apiRequest('/users/me', { schema: UserSchema })
        set({ user })
        return user
      },

      logout: async () => {
        const { refreshToken } = get()
        if (refreshToken !== null) {
          try {
            await apiRequest('/auth/logout', {
              method: 'POST',
              body: { refreshToken },
              schema: MessageResponseSchema,
              auth: false,
            })
          } catch {
            // Jeton déjà révoqué ou serveur injoignable : la purge locale suffit.
          }
        }
        set({ ...EMPTY_SESSION })
      },

      setTokens: (tokens) => set(tokens),
      setUser: (user) => set({ user }),
      clearAuth: () => set({ ...EMPTY_SESSION }),
    }),
    {
      name: 'tsinjo.auth.v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
    },
  ),
)
