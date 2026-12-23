import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Station, CustomStation, ThemeMode, AccentColor, Quality } from '../types'

type RadioState = {
  favorites: Station[]
  customStations: CustomStation[]
  volume: number
  lastStationId: string | null
  lastStation: Station | CustomStation | null
  themeMode: ThemeMode
  accent: AccentColor
  quality: Quality
  addFavorite: (station: Station) => void
  removeFavorite: (stationuuid: string) => void
  addCustomStation: (station: CustomStation) => void
  removeCustomStation: (id: string) => void
  setVolume: (volume: number) => void
  setLastStation: (item: Station | CustomStation | null) => void
  setThemeMode: (mode: ThemeMode) => void
  setAccent: (accent: AccentColor) => void
  setQuality: (quality: Quality) => void
}

export const useRadioStore = create<RadioState>()(
  persist(
    (set) => ({
      favorites: [],
      customStations: [],
      volume: 0.8,
      lastStationId: null,
      lastStation: null,
      themeMode: 'system',
      accent: 'gray',
      quality: 'all',
      addFavorite: (station) =>
        set((state) => {
          if (state.favorites.some((s) => s.stationuuid === station.stationuuid)) {
            return state
          }
          return { favorites: [...state.favorites, station] }
        }),
      removeFavorite: (stationuuid) =>
        set((state) => ({
          favorites: state.favorites.filter((s) => s.stationuuid !== stationuuid)
        })),
      addCustomStation: (station) =>
        set((state) => ({
          customStations: [...state.customStations, station]
        })),
      removeCustomStation: (id) =>
        set((state) => ({
          customStations: state.customStations.filter((s) => s.id !== id)
        })),
      setVolume: (volume) => set({ volume }),
      setLastStation: (item) =>
        set({
          lastStation: item,
          lastStationId: item ? ('stationuuid' in item ? item.stationuuid : item.id) : null
        }),
      setThemeMode: (mode) => set({ themeMode: mode }),
      setAccent: (accent) => set({ accent }),
      setQuality: (quality) => set({ quality })
    }),
    {
      name: 'radio-storage',
      version: 1,
      migrate: (state) => state as RadioState,
      partialize: (state) => ({
        favorites: state.favorites,
        customStations: state.customStations,
        volume: state.volume,
        lastStationId: state.lastStationId,
        lastStation: state.lastStation,
        themeMode: state.themeMode,
        accent: state.accent,
        quality: state.quality
      })
    }
  )
)