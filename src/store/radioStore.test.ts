import { describe, it, expect, beforeEach } from 'vitest'
import { useRadioStore } from './radioStore'
import type { Station } from '../types'

const mk = (uuid: string): Station => ({
  stationuuid: uuid,
  name: uuid,
  url: 'https://x',
  url_resolved: 'https://x',
  favicon: '',
  country: '',
  countrycode: '',
  tags: '',
  bitrate: 128,
  codec: '',
  lastcheckok: 1
})

describe('radioStore', () => {
  beforeEach(() => {
    useRadioStore.persist.clearStorage()
    useRadioStore.setState({
      favorites: [],
      customStations: [],
      lastStation: null,
      lastStationId: null
    })
  })

  it('adds and removes favorite', () => {
    const s = mk('a')
    useRadioStore.getState().addFavorite(s)
    expect(useRadioStore.getState().favorites).toHaveLength(1)
    useRadioStore.getState().removeFavorite('a')
    expect(useRadioStore.getState().favorites).toHaveLength(0)
  })

  it('does not duplicate favorites', () => {
    const s = mk('a')
    useRadioStore.getState().addFavorite(s)
    useRadioStore.getState().addFavorite(s)
    expect(useRadioStore.getState().favorites).toHaveLength(1)
  })

  it('sets last station id for station and custom', () => {
    useRadioStore.getState().setLastStation(mk('a'))
    expect(useRadioStore.getState().lastStationId).toBe('a')
    useRadioStore.getState().setLastStation({ id: 'c', name: 'c', url: 'https://x' })
    expect(useRadioStore.getState().lastStationId).toBe('c')
    useRadioStore.getState().setLastStation(null)
    expect(useRadioStore.getState().lastStationId).toBeNull()
  })
})