import { useEffect, useRef, useState } from 'react'
import type { Station } from '../types'
import { searchStations, ApiError } from '../api/radioBrowser'

type UseStationsArgs = {
  enabled: boolean
  online: boolean
  query: string
  tag: string | null
}

export function useStations({ enabled, online, query, tag }: UseStationsArgs) {
  const [results, setResults] = useState<Station[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const debounceRef = useRef<number | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (!enabled) return
    if (!online) {
      setError('No internet connection')
      setLoading(false)
      return
    }
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current)
    }
    debounceRef.current = window.setTimeout(async () => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller
      setLoading(true)
      setError(null)
      try {
        const term = query.trim()
        const data = await searchStations({
          name: term || undefined,
          tag: !term && tag ? tag : undefined,
          signal: controller.signal
        })
        setResults(data)
      } catch (e) {
        if ((e as Error).name === 'AbortError') return
        if (e instanceof ApiError) {
          if (e.kind === 'timeout') setError('Request timed out')
          else if (e.kind === 'network') setError('Network error')
          else if (e.kind === 'http') setError('Server error')
          else setError('Failed to load stations')
        } else {
          setError('Failed to load stations')
        }
      } finally {
        setLoading(false)
      }
    }, 400)

    return () => {
      if (debounceRef.current !== null) {
        window.clearTimeout(debounceRef.current)
      }
    }
  }, [enabled, online, query, tag])

  return { results, loading, error }
}