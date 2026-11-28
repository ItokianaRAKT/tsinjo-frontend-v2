import { z } from 'zod'
import { AuthTokensResponseSchema } from '../schemas/auth.schema'
import { useAuthStore } from '../store/useAuthStore'
import { ApiError } from './apiError'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1'

const ErrorBodySchema = z.object({
  message: z.union([z.string(), z.array(z.string())]),
})

interface RequestOptions<S extends z.ZodType> {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  /** Schéma Zod de la réponse : une réponse hors contrat est rejetée. */
  schema: S
  /** Envoie le jeton d'accès (par défaut) ; `false` pour login/register/refresh. */
  auth?: boolean
  headers?: Record<string, string>
}

async function send(
  path: string,
  options: RequestOptions<z.ZodType>,
  accessToken: string | null,
): Promise<Response> {
  const headers: Record<string, string> = { ...options.headers }
  let body: BodyInit | undefined
  if (options.body instanceof FormData) {
    body = options.body
  } else if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(options.body)
  }
  if (accessToken !== null) headers.Authorization = `Bearer ${accessToken}`
  return fetch(`${API_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body,
  })
}

async function errorMessage(response: Response): Promise<string> {
  const body: unknown = await response.json().catch(() => null)
  const parsed = ErrorBodySchema.safeParse(body)
  if (!parsed.success) return `Erreur ${response.status}`
  return Array.isArray(parsed.data.message)
    ? parsed.data.message.join(' ')
    : parsed.data.message
}

/** Rafraîchit les jetons ; déconnecte si le refresh token est refusé. */
async function refreshTokens(): Promise<boolean> {
  const { refreshToken, setTokens, clearAuth } = useAuthStore.getState()
  if (refreshToken === null) return false
  try {
    const response = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
    if (!response.ok) {
      clearAuth()
      return false
    }
    const parsed = AuthTokensResponseSchema.safeParse(await response.json())
    if (!parsed.success) {
      clearAuth()
      return false
    }
    setTokens(parsed.data)
    return true
  } catch {
    clearAuth()
    return false
  }
}

let refreshing: Promise<boolean> | null = null

/** File d'attente : un seul `POST /auth/refresh`, les autres 401 l'attendent. */
function refreshOnce(): Promise<boolean> {
  refreshing ??= refreshTokens().finally(() => {
    refreshing = null
  })
  return refreshing
}

/**
 * Appel typé à l'API Tsinjo. Sur 401, rafraîchit les jetons puis rejoue la
 * requête une seule fois ; en cas d'échec du refresh, la session est effacée.
 */
export async function apiRequest<S extends z.ZodType>(
  path: string,
  options: RequestOptions<S>,
): Promise<z.infer<S>> {
  const useAuth = options.auth ?? true
  const token = (): string | null => useAuthStore.getState().accessToken
  let response = await send(path, options, useAuth ? token() : null)

  if (response.status === 401 && useAuth && (await refreshOnce())) {
    response = await send(path, options, token())
  }
  if (response.status === 401 && useAuth) useAuthStore.getState().clearAuth()
  if (!response.ok) throw new ApiError(response.status, await errorMessage(response))

  const parsed = options.schema.safeParse(await response.json())
  if (!parsed.success) {
    throw new ApiError(response.status, 'Réponse inattendue du serveur.')
  }
  return parsed.data
}
