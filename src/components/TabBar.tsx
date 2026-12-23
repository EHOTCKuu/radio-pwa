import type { Tab } from '../types'
import styles from './TabBar.module.scss'

type TabBarProps = {
  active: Tab
  onSelect: (tab: Tab) => void
  favoritesCount: number
}

export function TabBar({ active, onSelect, favoritesCount }: TabBarProps) {
  return (
    <div className={styles.bar}>
      <button
        className={`${styles.tab} ${active === 'favorites' ? styles.active : ''}`}
        onClick={() => onSelect('favorites')}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill={active === 'favorites' ? 'var(--accent)' : 'none'} stroke={active === 'favorites' ? 'var(--accent)' : 'var(--text-muted)'} strokeWidth="2">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
        <span>Favorites{favoritesCount > 0 ? ` (${favoritesCount})` : ''}</span>
      </button>
      <button
        className={`${styles.tab} ${active === 'browse' ? styles.active : ''}`}
        onClick={() => onSelect('browse')}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={active === 'browse' ? 'var(--accent)' : 'var(--text-muted)'} strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
        </svg>
        <span>Browse</span>
      </button>
    </div>
  )
}