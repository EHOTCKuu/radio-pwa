import type { Station } from '../types'

const API_HOSTS = [
  'https://de1.api.radio-browser.info/json/stations',
  'https://nl1.api.radio-browser.info/json/stations',
  'https://at1.api.radio-browser.info/json/stations'
]
const TIMEOUT_MS = 15000
const CACHE_TTL = 5 * 60 * 1000

type CacheEntry = {
  timestamp: number
  data: Station[]
}

const cache = new Map<string, CacheEntry>()

export class ApiError extends Error {
  kind: 'timeout' | 'network' | 'http' | 'parse'
  constructor(kind: ApiError['kind'], message?: string) {
    super(message ?? kind)
    this.kind = kind
  }
}

async function fetchJsonWithTimeout<T>(url: string, signal?: AbortSignal): Promise<T> {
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

async function fetchFromAnyHost<T>(buildPath: (host: string) => string, signal?: AbortSignal): Promise<T> {
  let lastError: unknown = null
  for (const host of API_HOSTS) {
    try {
      return await fetchJsonWithTimeout<T>(buildPath(host), signal)
    } catch (e) {
      if ((e as Error).name === 'AbortError') throw e
      lastError = e
    }
  }
  throw lastError instanceof Error ? lastError : new ApiError('network')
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
  let path: string
  if (params.name) {
    query.set('name', params.name)
    path = `/search?${query.toString()}`
  } else if (params.tag) {
    query.set('tag', params.tag)
    path = `/search?${query.toString()}`
  } else {
    path = `?${query.toString()}`
  }

  const cacheKey = path
  const cached = cache.get(cacheKey)
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data
  }

  const data = await fetchFromAnyHost<Station[]>((host) => `${host}${path}`, params.signal)
  const filtered = data.filter(isHttps)
  cache.set(cacheKey, { timestamp: Date.now(), data: filtered })
  return filtered
}