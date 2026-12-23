import { useEffect, useState } from 'react'
import type { Station, CustomStation } from '../types'
import { countryCodeToFlag } from '../utils/country'
import { isStation } from '../utils/quality'
import styles from './PlayerBar.module.scss'

type PlayerBarProps = {
  status: 'idle' | 'loading' | 'playing' | 'error'
  currentItem: Station | CustomStation | null
  lastStation: Station | CustomStation | null
  sleepEndAt: number | null
  onTogglePlay: () => void
  onNext: () => void
  onPrev: () => void
  onPlayLast: (item: Station | CustomStation) => void
  onSetSleepTimer: (minutes: number | null) => void
  onSleepEnd: () => void
}

export function PlayerBar({
  status,
  currentItem,
  lastStation,
  sleepEndAt,
  onTogglePlay,
  onNext,
  onPrev,
  onPlayLast,
  onSetSleepTimer,
  onSleepEnd
}: PlayerBarProps) {
  const [remaining, setRemaining] = useState<number | null>(null)

  useEffect(() => {
    if (sleepEndAt === null) {
      setRemaining(null)
      return
    }
    const tick = () => {
      const diff = sleepEndAt - Date.now()
      if (diff <= 0) {
        setRemaining(0)
        onSleepEnd()
        return
      }
      setRemaining(diff)
    }
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [sleepEndAt, onSleepEnd])

  const formatRemaining = (ms: number) => {
    const total = Math.ceil(ms / 1000)
    const m = Math.floor(total / 60)
    const s = total % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  const name = currentItem ? currentItem.name : 'No station selected'
  const flag = currentItem ? countryCodeToFlag(currentItem.countrycode) : ''
  const bitrate =
    currentItem && isStation(currentItem) && currentItem.bitrate
      ? `${currentItem.bitrate} kbps`
      : ''
  const isPlaying = status === 'playing'
  const isLoading = status === 'loading'
  const isError = status === 'error'

  return (
    <div className={styles.bar}>
      <div className={styles.info} aria-live="polite">
        <span className={styles.name}>
          {flag} {name}
        </span>
        {bitrate && <span className={styles.meta}>{bitrate}</span>}
        {isError && <span className={styles.error}>Stream error</span>}
        {isLoading && <span className={styles.loading}>Connecting…</span>}
      </div>

      {!currentItem && lastStation && (
        <button className={styles.lastRow} onClick={() => onPlayLast(lastStation)}>
          <span className={styles.lastLabel}>Last:</span>
          <span className={styles.lastName}>{lastStation.name}</span>
        </button>
      )}

      <div className={styles.controls}>
        <button className={styles.sideBtn} onClick={onPrev} aria-label="Previous">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M6 6h2v12H6V6zm3.5 6l8.5 6V6l-8.5 6z" fill="currentColor" />
          </svg>
        </button>
        <button
          className={styles.playBtn}
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isLoading ? (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <circle
                cx="12"
                cy="12"
                r="8"
                stroke="currentColor"
                strokeWidth="2"
                strokeDasharray="32"
                strokeLinecap="round"
              >
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  from="0 12 12"
                  to="360 12 12"
                  dur="1s"
                  repeatCount="indefinite"
                />
              </circle>
            </svg>
          ) : isPlaying ? (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <rect x="6" y="4" width="4" height="16" fill="currentColor" />
              <rect x="14" y="4" width="4" height="16" fill="currentColor" />
            </svg>
          ) : (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path d="M8 5v14l11-7L8 5z" fill="currentColor" />
            </svg>
          )}
        </button>
        <button className={styles.sideBtn} onClick={onNext} aria-label="Next">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M16 6h2v12h-2V6zm-3.5 6L4 6v12l8.5-6z" fill="currentColor" />
          </svg>
        </button>
      </div>

      <div className={styles.timerRow}>
        {[15, 30, 60].map((m) => {
          const active =
            remaining !== null &&
            sleepEndAt !== null &&
            sleepEndAt > Date.now() &&
            Math.round((sleepEndAt - Date.now()) / 60000) === m
          return (
            <button
              key={m}
              className={`${styles.timerBtn} ${active ? styles.timerActive : ''}`}
              onClick={() => {
                if (active) {
                  onSetSleepTimer(null)
                } else {
                  onSetSleepTimer(m)
                }
              }}
              aria-pressed={active}
            >
              {active && remaining !== null ? formatRemaining(remaining) : `${m} min`}
            </button>
          )
        })}
      </div>
    </div>
  )
}