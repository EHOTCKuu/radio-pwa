import { useEffect } from 'react'
import type { ThemeMode, AccentColor } from '../types'
import { useRadioStore } from '../store/radioStore'
import styles from './SettingsModal.module.scss'

type SettingsModalProps = {
  open: boolean
  onClose: () => void
}

const THEMES: { value: ThemeMode; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' }
]

const ACCENTS: { value: AccentColor; color: string }[] = [
  { value: 'gray', color: '#ffffff' },
  { value: 'red', color: '#ff3b30' },
  { value: 'orange', color: '#ff9500' },
  { value: 'green', color: '#34c759' },
  { value: 'blue', color: '#0a84ff' },
  { value: 'purple', color: '#bf5af2' },
  { value: 'pink', color: '#ff2d55' },
  { value: 'cyan', color: '#32ade6' }
]

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const { themeMode, accent, setThemeMode, setAccent } = useRadioStore()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className={styles.overlay}
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
      }}
      role="presentation"
    >
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
      >
        <h2 className={styles.title}>Settings</h2>

        <div className={styles.section}>
          <div className={styles.label}>Theme</div>
          <div className={styles.row}>
            {THEMES.map((t) => (
              <button
                key={t.value}
                className={`${styles.option} ${themeMode === t.value ? styles.active : ''}`}
                onClick={() => setThemeMode(t.value)}
                aria-pressed={themeMode === t.value}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles.label}>Accent color</div>
          <div className={styles.swatches}>
            {ACCENTS.map((a) => (
              <button
                key={a.value}
                className={`${styles.swatch} ${accent === a.value ? styles.swatchActive : ''}`}
                style={{ background: a.color }}
                onClick={() => setAccent(a.value)}
                aria-label={a.value}
                aria-pressed={accent === a.value}
              />
            ))}
          </div>
        </div>

        <div className={styles.actions}>
          <button className={styles.close} onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}