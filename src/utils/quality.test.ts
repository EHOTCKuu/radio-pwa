import { describe, it, expect } from 'vitest'
import { filterByQuality, getEffectiveBitrate, isStation } from './quality'
import type { Station, CustomStation } from '../types'

const mk = (uuid: string, bitrate: number): Station => ({
  stationuuid: uuid,
  name: uuid,
  url: 'https://x',
  url_resolved: 'https://x',
  favicon: '',
  country: '',
  countrycode: '',
  tags: '',
  bitrate,
  codec: '',
  lastcheckok: 1
})

describe('quality utils', () => {
  it('isStation detects station vs custom', () => {
    expect(isStation(mk('a', 128))).toBe(true)
    const c: CustomStation = { id: 'c', name: 'c', url: 'https://x' }
    expect(isStation(c)).toBe(false)
  })

  it('getEffectiveBitrate returns bitrate or default', () => {
    expect(getEffectiveBitrate(mk('a', 128))).toBe(128)
    expect(getEffectiveBitrate(mk('a', 0))).toBe(0)
    const c: CustomStation = { id: 'c', name: 'c', url: 'https://x' }
    expect(getEffectiveBitrate(c)).toBe(128)
  })

  it('all returns items as-is', () => {
    const items = [mk('a', 64), mk('b', 128)]
    expect(filterByQuality(items, 'all')).toEqual(items)
  })

  it('low sorts ascending, zero last', () => {
    const items = [mk('a', 0), mk('b', 128), mk('c', 64)]
    const res = filterByQuality(items, 'low')
    expect(res.map((s) => s.stationuuid)).toEqual(['c', 'b', 'a'])
  })

  it('high filters >= 128 and keeps unknown', () => {
    const items = [mk('a', 0), mk('b', 64), mk('c', 128), mk('d', 320)]
    const res = filterByQuality(items, 'high')
    expect(res.map((s) => s.stationuuid)).toEqual(['a', 'c', 'd'])
  })

  it('bestFirst sorts descending', () => {
    const items = [mk('a', 64), mk('b', 320), mk('c', 128)]
    const res = filterByQuality(items, 'bestFirst')
    expect(res.map((s) => s.stationuuid)).toEqual(['b', 'c', 'a'])
  })
})