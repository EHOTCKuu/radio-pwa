import type { Station } from '../types'

const API = 'https://de1.api.radio-browser.info/json/stations'
const TIMEOUT_MS = 8000

type CacheEntry = {
  timestamp: number
  data: Station[]
}

const cache = new Map<string, CacheEntry>()
const CACHE_TTL = 5 * 60 * 1000

export class ApiError extends Error {
  kind: 'timeout' | 'network' | 'http' | 'parse'
  constructor(kind: ApiError['kind'], message?: string) {
    super(message ?? kind)
    this.kind = kind
  }
}

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), TIMEOUT_MS)
  if (signal) {
    if (signal.aborted) controller.abort()
    else signal.addEventListener('abort', () => controller.abort(), { once: true })
  }
  try {
    const res = await fetch(url, { signal: controller.signal })
    if (!res.ok) throw new ApiError('http', `HTTP ${res.status}`)
    return (await res.json()) as T
  } catch (e) {
    if ((e as Error).name === 'AbortError') {
      if (signal?.aborted) throw e
      throw new ApiError('timeout')
    }
    if (e instanceof ApiError) throw e
    throw new ApiError('network')
  } finally {
    window.clearTimeout(timeoutId)
  }
}

function isHttps(s: Station): boolean {
  const url = s.url_resolved || s.url || ''
  return url.startsWith('https://')
}

export type SearchStationsArgs = {
  name?: string | undefined
  tag?: string | undefined
  limit?: number | undefined
  signal?: AbortSignal | undefined
}

export async function searchStations(params: SearchStationsArgs): Promise<Station[]> {
  const query = new URLSearchParams({
    hidebroken: 'true',
    limit: String(params.limit ?? 60),
    order: 'clickcount',
    reverse: 'true'
  })
  let url: string
  if (params.name) {
    query.set('name', params.name)
    url = `${API}/search?${query.toString()}`
  } else if (params.tag) {
    query.set('tag', params.tag)
    url = `${API}/search?${query.toString()}`
  } else {
    url = `${API}?${query.toString()}`
  }

  const key = url
  const cached = cache.get(key)
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data
  }

  const data = await fetchJson<Station[]>(url, params.signal)
  const filtered = data.filter(isHttps)
  cache.set(key, { timestamp: Date.now(), data: filtered })
  return filtered
}