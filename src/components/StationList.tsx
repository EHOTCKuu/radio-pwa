import { useEffect, useRef } from 'react'
import type { Station, CustomStation } from '../types'
import { countryCodeToFlag, countryTint } from '../utils/country'
import { isStation } from '../utils/quality'
import styles from './StationList.module.scss'

type StationListProps = {
  stations: (Station | CustomStation)[]
  favorites: Station[]
  activeId: string | null
  isPlaying: boolean
  onSelect: (item: Station | CustomStation) => void
  onToggleFavorite: (station: Station) => void
  onRemoveCustom?: ((id: string) => void) | undefined
  emptyText?: string | undefined
  onGoBrowse?: (() => void) | undefined
}

export function StationList({
  stations,
  favorites,
  activeId,
  isPlaying,
  onSelect,
  onToggleFavorite,
  onRemoveCustom,
  emptyText,
  onGoBrowse
}: StationListProps) {
  const activeRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!activeId || !activeRef.current) return
    activeRef.current.scrollIntoView({
      behavior: 'auto',
      block: 'center'
    })
  }, [activeId])

  if (stations.length === 0) {
    return (
      <div className={styles.empty} role="status">
        <div className={styles.emptyText}>{emptyText ?? 'No stations'}</div>
        {onGoBrowse && (
          <button className={styles.emptyBtn} onClick={onGoBrowse}>
            Go to Browse
          </button>
        )}
      </div>
    )
  }

  return (
    <div className={styles.list} role="list">
      {stations.map((item) => {
        const custom = !isStation(item)
        const id = custom ? item.id : item.stationuuid
        const active = activeId === id
        const fav = !custom && favorites.some((f) => f.stationuuid === item.stationuuid)
        const code = item.countrycode
        const flag = countryCodeToFlag(code)
        const tint = countryTint(code)

        return (
          <div
            key={id}
            ref={active ? activeRef : undefined}
            className={`${styles.item} ${active ? styles.itemActive : ''}`}
            style={tint ? { background: tint } : undefined}
            role="listitem"
          >
            <button
              className={styles.main}
              onClick={() => onSelect(item)}
              aria-current={active ? 'true' : undefined}
            >
              <span className={styles.nameRow}>
                {active && isPlaying ? (
                  <span className={styles.eq}>
                    <span className={styles.eqBar} />
                    <span className={styles.eqBar} />
                    <span className={styles.eqBar} />
                  </span>
                ) : active ? (
                  <span className={styles.nowPlayingDot} />
                ) : null}
                <span className={styles.name}>
                  {flag} {item.name}
                </span>
              </span>
              {!custom && (
                <span className={styles.meta}>
                  {item.country}
                  {item.bitrate ? ` · ${item.bitrate} kbps` : ''}
                </span>
              )}
            </button>
            {!custom && (
              <button
                className={styles.favBtn}
                onClick={(e) => {
                  e.stopPropagation()
                  onToggleFavorite(item)
                }}
                aria-label={fav ? 'Remove favorite' : 'Add favorite'}
                aria-pressed={fav}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill={fav ? 'var(--error)' : 'none'} stroke={fav ? 'var(--error)' : 'var(--text-muted)'} strokeWidth="2">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              </button>
            )}
            {custom && onRemoveCustom && (
              <button
                className={styles.removeBtn}
                onClick={(e) => {
                  e.stopPropagation()
                  onRemoveCustom(item.id)
                }}
                aria-label="Remove"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        )
      })}
    </div>
  )
}