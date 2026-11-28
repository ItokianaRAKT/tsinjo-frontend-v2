import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '../lib/apiError'
import type { Shop } from '../schemas/merchant.schema'
import { getMyMerchant } from '../services/merchants.service'
import { useAuthStore } from '../store/useAuthStore'

interface MyShopState {
  shop: Shop | null
  loading: boolean
  error: string | null
  reload: () => Promise<void>
}

const messageOf = (cause: unknown): string =>
  cause instanceof ApiError ? cause.message : 'Chargement de la boutique impossible.'

/** Charge la boutique du compte connecté (`null` s'il n'en a pas encore). */
export function useMyShop(): MyShopState {
  const user = useAuthStore((state) => state.user)
  const [shop, setShop] = useState<Shop | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (user === null) return
    let active = true
    getMyMerchant().then(
      (result) => {
        if (!active) return
        setShop(result)
        setError(null)
        setLoading(false)
      },
      (cause: unknown) => {
        if (!active) return
        setError(messageOf(cause))
        setLoading(false)
      },
    )
    return () => {
      active = false
    }
  }, [user])

  const reload = useCallback(async (): Promise<void> => {
    if (user === null) return
    setLoading(true)
    try {
      setShop(await getMyMerchant())
      setError(null)
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setLoading(false)
    }
  }, [user])

  return {
    shop: user === null ? null : shop,
    loading: user === null ? false : loading,
    error,
    reload,
  }
}
