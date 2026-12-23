import { useEffect, useMemo, useState } from 'react'
import type { Station, CustomStation, Tab, Quality } from './types'
import { useRadioStore } from './store/radioStore'
import { useRadioPlayer } from './hooks/useRadioPlayer'
import { useTheme } from './hooks/useTheme'
import { useOnline } from './hooks/useOnline'
import { useStations } from './hooks/useStations'
import { useWhiteNoise } from './hooks/useWhiteNoise'
import { useSleepTimer } from './hooks/useSleepTimer'
import { PlayerBar } from './components/PlayerBar'
import { StationList } from './components/StationList'
import { SearchBar } from './components/SearchBar'
import { TabBar } from './components/TabBar'
import { AddStationModal } from './components/AddStationModal'
import { SettingsModal } from './components/SettingsModal'
import { filterByQuality, isStation } from './utils/quality'
import styles from './App.module.scss'

const CHIPS = ['lofi', 'rock', 'electronic', 'jazz', 'news', 'russian']
const QUALITIES: { value: Quality; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'low', label: 'Low' },
  { value: 'standard', label: 'Standard' },
  { value: 'high', label: 'High' },
  { value: 'bestFirst', label: 'Best first' },
  { value: 'worstFirst', label: 'Worst first' }
]

export default function App() {
  useTheme()
  const online = useOnline()

  const {
    favorites,
    customStations,
    quality,
    lastStation,
    addFavorite,
    removeFavorite,
    addCustomStation,
    removeCustomStation,
    setQuality
  } = useRadioStore()

  const { status, currentItem, playItem, togglePlay } = useRadioPlayer()
  const noise = useWhiteNoise()
  const sleep = useSleepTimer()

  const [tab, setTab] = useState<Tab>(favorites.length > 0 ? 'favorites' : 'browse')
  const [query, setQuery] = useState('')
  const [activeChip, setActiveChip] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const { results, loading, error } = useStations({
    enabled: tab === 'browse',
    online,
    query,
    tag: activeChip
  })

  const browseItems: (Station | CustomStation)[] = useMemo(() => {
    const base = query.trim() || activeChip ? results : [...customStations, ...results]
    return filterByQuality(base, quality)
  }, [query, activeChip, results, customStations, quality])

  const favoriteItems: (Station | CustomStation)[] = useMemo(() => {
    return [...customStations, ...favorites]
  }, [customStations, favorites])

  const displayed = tab === 'favorites' ? favoriteItems : browseItems

  const activeId = useMemo(() => {
    if (!currentItem) return null
    return isStation(currentItem) ? currentItem.stationuuid : currentItem.id
  }, [currentItem])

  const stopNoiseIfOn = () => {
    if (noise.on) noise.stop()
  }

  const handleSelect = (item: Station | CustomStation) => {
    stopNoiseIfOn()
    playItem(item)
  }

  const handleTogglePlay = () => {
    stopNoiseIfOn()
    togglePlay()
  }

  const handleNext = () => {
    if (displayed.length === 0) return
    const idx = currentItem
      ? displayed.findIndex((s) =>
          isStation(s)
            ? isStation(currentItem) && s.stationuuid === currentItem.stationuuid
            : !isStation(currentItem) && s.id === currentItem.id
        )
      : -1
    const next = displayed[(idx + 1) % displayed.length]
    if (next) {
      stopNoiseIfOn()
      playItem(next)
    }
  }

  const handlePrev = () => {
    if (displayed.length === 0) return
    const idx = currentItem
      ? displayed.findIndex((s) =>
          isStation(s)
            ? isStation(currentItem) && s.stationuuid === currentItem.stationuuid
            : !isStation(currentItem) && s.id === currentItem.id
        )
      : -1
    const prev = displayed[(idx - 1 + displayed.length) % displayed.length]
    if (prev) {
      stopNoiseIfOn()
      playItem(prev)
    }
  }

  const handleRandom = () => {
    const pool = tab === 'favorites' ? favoriteItems : browseItems
    if (pool.length === 0) return
    const pick = pool[Math.floor(Math.random() * pool.length)]
    if (!pick) return
    stopNoiseIfOn()
    playItem(pick)
  }

  const handlePlayLast = (item: Station | CustomStation) => {
    stopNoiseIfOn()
    playItem(item)
  }

  const handleSleepEnd = () => {
    sleep.clear()
    if (status === 'playing') togglePlay()
    noise.stop()
  }

  const handleToggleWhiteNoise = async () => {
    if (noise.on) {
      noise.stop()
      return
    }
    if (status === 'playing') togglePlay()
    await noise.toggle()
  }

  useEffect(() => {
    const onNext = () => handleNext()
    const onPrev = () => handlePrev()
    window.addEventListener('radio-next', onNext)
    window.addEventListener('radio-prev', onPrev)
    return () => {
      window.removeEventListener('radio-next', onNext)
      window.removeEventListener('radio-prev', onPrev)
    }
  })

  const handleToggleFavorite = (station: Station) => {
    if (favorites.some((s) => s.stationuuid === station.stationuuid)) {
      removeFavorite(station.stationuuid)
    } else {
      addFavorite(station)
    }
  }

  const handleAddCustom = (name: string, url: string, country: string, countrycode: string) => {
    const station: CustomStation = {
      id: crypto.randomUUID(),
      name,
      url
    }
    if (country) station.country = country
    if (countrycode) station.countrycode = countrycode
    addCustomStation(station)
  }

  return (
    <div className={styles.app}>
      {!online && <div className={styles.offlineBanner}>No internet connection</div>}

      <div className={styles.header}>
        <h1 className={styles.title}>Radio</h1>
        <div className={styles.headerActions}>
          <button
            className={`${styles.sleepBtn} ${noise.on ? styles.sleepBtnActive : ''}`}
            onClick={handleToggleWhiteNoise}
            aria-label="White noise"
            aria-pressed={noise.on}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
            </svg>
          </button>
          <button className={styles.randomBtn} onClick={handleRandom} aria-label="Random station">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
            </svg>
          </button>
          <button className={styles.addBtn} onClick={() => setModalOpen(true)}>
            + Add
          </button>
          <button
            className={styles.settingsBtn}
            onClick={() => setSettingsOpen(true)}
            aria-label="Settings"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
            </svg>
          </button>
        </div>
      </div>

      <div className={styles.content}>
        {tab === 'browse' && (
          <>
            <SearchBar
              value={query}
              onChange={setQuery}
              onClear={() => setQuery('')}
            />
            <div className={styles.chips}>
              {CHIPS.map((chip) => (
                <button
                  key={chip}
                  className={`${styles.chip} ${activeChip === chip ? styles.active : ''}`}
                  onClick={() => setActiveChip(activeChip === chip ? null : chip)}
                  aria-pressed={activeChip === chip}
                >
                  {chip}
                </button>
              ))}
            </div>
            <div className={styles.qualityRow}>
              {QUALITIES.map((q) => (
                <button
                  key={q.value}
                  className={`${styles.qualityBtn} ${quality === q.value ? styles.active : ''}`}
                  onClick={() => setQuality(q.value)}
                  aria-pressed={quality === q.value}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </>
        )}

        {tab === 'browse' && customStations.length > 0 && !query && !activeChip && (
          <div className={styles.sectionTitle}>Your stations</div>
        )}

        {loading && <div className={styles.loading}>Loading…</div>}
        {error && <div className={styles.error}>{error}</div>}

        {!loading && !error && (
          <StationList
            stations={displayed}
            favorites={favorites}
            activeId={activeId}
            isPlaying={status === 'playing'}
            onSelect={handleSelect}
            onToggleFavorite={handleToggleFavorite}
            onRemoveCustom={removeCustomStation}
            emptyText={
              tab === 'favorites'
                ? 'No favorites yet. Tap the heart on any station in Browse to add it here.'
                : 'No stations found'
            }
            onGoBrowse={tab === 'favorites' ? () => setTab('browse') : undefined}
          />
        )}
      </div>

      <PlayerBar
        status={status}
        currentItem={currentItem}
        lastStation={lastStation}
        sleepEndAt={sleep.endAt}
        onTogglePlay={handleTogglePlay}
        onNext={handleNext}
        onPrev={handlePrev}
        onPlayLast={handlePlayLast}
        onSetSleepTimer={sleep.set}
        onSleepEnd={handleSleepEnd}
      />

      <TabBar
        active={tab}
        onSelect={setTab}
        favoritesCount={favorites.length + customStations.length}
      />

      <AddStationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onAdd={handleAddCustom}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  )
}