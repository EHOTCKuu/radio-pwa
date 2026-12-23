import { useCallback, useState } from 'react'

export function useSleepTimer() {
  const [endAt, setEndAt] = useState<number | null>(null)

  const set = useCallback((minutes: number | null) => {
    if (minutes === null) {
      setEndAt(null)
      return
    }
    setEndAt(Date.now() + minutes * 60 * 1000)
  }, [])

  const clear = useCallback(() => setEndAt(null), [])

  return { endAt, set, clear }
}