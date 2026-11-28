import { create } from 'zustand'
import type { FoodCategory, OfferSort } from '../schemas/offer.schema'

/** Centre d'Antananarivo : repli quand la géolocalisation est refusée. */
export const ANTANANARIVO_CENTER = { lat: -18.8792, lng: 47.5079 } as const

/** Filtres du catalogue, alignés sur les query params de `GET /offers`. */
export interface FilterState {
  query: string
  category: FoodCategory | null
  quartier: string
  onlyFree: boolean
  lat: number | null
  lng: number | null
  maxDistanceKm: number | null
  sortBy: OfferSort
  page: number
  limit: number
}

export const DEFAULT_FILTERS: FilterState = {
  query: '',
  category: null,
  quartier: '',
  onlyFree: false,
  lat: null,
  lng: null,
  maxDistanceKm: null,
  sortBy: 'default',
  page: 1,
  limit: 20,
}

interface FilterActions {
  /** Applique un sous-ensemble de filtres et revient à la première page. */
  setFilters: (filters: Partial<FilterState>) => void
  /** Active la position GPS et le tri par distance. */
  locate: (coords: { lat: number; lng: number }) => void
  resetFilters: () => void
}

export type FilterStore = FilterState & FilterActions

export const useFilterStore = create<FilterStore>((set) => ({
  ...DEFAULT_FILTERS,
  setFilters: (filters) =>
    set((state) => ({ ...state, ...filters, page: filters.page ?? 1 })),
  locate: (coords) =>
    set((state) => ({
      ...state,
      lat: coords.lat,
      lng: coords.lng,
      sortBy: 'distance',
      page: 1,
    })),
  resetFilters: () => set(DEFAULT_FILTERS),
}))
