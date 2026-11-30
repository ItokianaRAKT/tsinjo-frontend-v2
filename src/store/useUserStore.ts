import { z } from 'zod'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

interface UserState {
  /** Identifiants UUID des offres mises en favoris (état local persistant). */
  favorites: string[]
  /** Ajoute ou retire une offre des favoris. */
  toggleFavorite: (offerId: string) => void
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      favorites: [],
      toggleFavorite: (offerId) =>
        set((state) => ({
          favorites: state.favorites.includes(offerId)
            ? state.favorites.filter((id) => id !== offerId)
            : [...state.favorites, z.uuid().parse(offerId)],
        })),
    }),
    {
      name: 'tsinjo.favorites.v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ favorites: state.favorites }),
    },
  ),
)

/** Sélecteur : l’offre est-elle en favoris ? */
export const isFavoriteSelector =
  (offerId: string) =>
  (state: UserState): boolean =>
    state.favorites.includes(offerId)
