import { useEffect, useState } from 'react'
import { validateStreamUrl } from '../utils/url'
import styles from './AddStationModal.module.scss'

type AddStationModalProps = {
  open: boolean
  onClose: () => void
  onAdd: (name: string, url: string, country: string, countrycode: string) => void
}

export function AddStationModal({ open, onClose, onAdd }: AddStationModalProps) {
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  const [country, setCountry] = useState('')
  const [countrycode, setCountrycode] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const handleSubmit = () => {
    const trimmedName = name.trim()
    if (!trimmedName) {
      setError('Enter station name')
      return
    }
    const validation = validateStreamUrl(url)
    if (!validation.ok) {
      setError(validation.reason)
      return
    }
    onAdd(trimmedName, url.trim(), country.trim(), countrycode.trim().toUpperCase())
    setName('')
    setUrl('')
    setCountry('')
    setCountrycode('')
    setError(null)
    onClose()
  }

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
        aria-label="Add custom station"
      >
        <h2 className={styles.title}>Add custom station</h2>
        <input
          className={styles.input}
          placeholder="Station name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className={styles.input}
          placeholder="https://stream.example.com/radio"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <input
          className={styles.input}
          placeholder="Country (optional)"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
        />
        <input
          className={styles.input}
          placeholder="Country code, e.g. RU (optional)"
          value={countrycode}
          onChange={(e) => setCountrycode(e.target.value)}
        />
        {error && <div className={styles.error}>{error}</div>}
        <div className={styles.actions}>
          <button className={styles.cancel} onClick={onClose}>
            Cancel
          </button>
          <button className={styles.confirm} onClick={handleSubmit}>
            Add
          </button>
        </div>
      </div>
    </div>
  )
}