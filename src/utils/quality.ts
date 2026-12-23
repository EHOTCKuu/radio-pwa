import type { Station, CustomStation, Quality } from '../types'

export function isStation(item: Station | CustomStation): item is Station {
  return 'stationuuid' in item
}

export function getStreamUrl(item: Station | CustomStation): string {
  if (isStation(item)) {
    return item.url_resolved || item.url
  }
  return item.url
}

export function getEffectiveBitrate(item: Station | CustomStation): number {
  if (!isStation(item)) return 128
  return item.bitrate || 0
}

export function filterByQuality<T extends Station | CustomStation>(
  items: T[],
  quality: Quality
): T[] {
  if (quality === 'all') return items

  if (quality === 'low') {
    return [...items].sort((a, b) => {
      const ba = getEffectiveBitrate(a)
      const bb = getEffectiveBitrate(b)
      return (ba === 0 ? 1 : 0) - (bb === 0 ? 1 : 0) || ba - bb
    })
  }

  if (quality === 'standard') {
    return [...items].sort((a, b) => {
      const ba = getEffectiveBitrate(a)
      const bb = getEffectiveBitrate(b)
      return Math.abs(ba - 128) - Math.abs(bb - 128)
    })
  }

  if (quality === 'high') {
    return items.filter((s) => {
      const b = getEffectiveBitrate(s)
      return b === 0 || b >= 128
    })
  }

  if (quality === 'bestFirst') {
    return [...items].sort((a, b) => getEffectiveBitrate(b) - getEffectiveBitrate(a))
  }

  if (quality === 'worstFirst') {
    return [...items].sort((a, b) => {
      const ba = getEffectiveBitrate(a)
      const bb = getEffectiveBitrate(b)
      return (ba === 0 ? 1 : 0) - (bb === 0 ? 1 : 0) || ba - bb
    })
  }

  return items
}