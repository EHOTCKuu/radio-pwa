import { useEffect, useRef, useCallback, useState } from 'react'
import type { Station, CustomStation, PlayerStatus } from '../types'
import { useRadioStore } from '../store/radioStore'
import { getStreamUrl, isStation } from '../utils/quality'

type PlayableItem = Station | CustomStation

export function useRadioPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [status, setStatus] = useState<PlayerStatus>('idle')
  const [currentItem, setCurrentItem] = useState<PlayableItem | null>(null)
  const retryCountRef = useRef(0)
  const retryTimerRef = useRef<number | null>(null)
  const currentItemRef = useRef<PlayableItem | null>(null)
  const { setVolume, setLastStation } = useRadioStore()

  useEffect(() => {
    currentItemRef.current = currentItem
  }, [currentItem])

  const clearRetry = useCallback(() => {
    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current)
      retryTimerRef.current = null
    }
  }, [])

  const updateMediaSession = useCallback((item: PlayableItem) => {
    if (!('mediaSession' in navigator)) return
    const meta = isStation(item)
      ? [item.country, item.tags].filter(Boolean).join(' · ')
      : 'Custom station'
    navigator.mediaSession.metadata = new MediaMetadata({
      title: item.name,
      artist: meta,
      album: 'Radio PWA',
      artwork: [
        {
          src: '/pwa-512x512.png',
          sizes: '512x512',
          type: 'image/png'
        }
      ]
    })
  }, [])

  const playItem = useCallback(
    async (item: PlayableItem) => {
      const url = getStreamUrl(item)
      if (!url || !url.startsWith('https://')) {
        setStatus('error')
        return
      }
      const audio = audioRef.current
      if (!audio) return
      clearRetry()
      retryCountRef.current = 0
      setStatus('loading')
      setCurrentItem(item)
      setLastStation(item)
      audio.src = url
      audio.volume = useRadioStore.getState().volume
      try {
        await audio.play()
        if (
          'mediaSession' in navigator &&
          typeof navigator.mediaSession.setPositionState === 'function'
        ) {
          try {
            navigator.mediaSession.setPositionState({
              duration: 0,
              playbackRate: 1,
              position: 0
            })
          } catch (err) {
            void err
          }
        }
        setStatus('playing')
        updateMediaSession(item)
        if ('mediaSession' in navigator) {
          navigator.mediaSession.playbackState = 'playing'
        }
      } catch {
        setStatus('error')
        if ('mediaSession' in navigator) {
          navigator.mediaSession.playbackState = 'paused'
        }
      }
    },
    [updateMediaSession, setLastStation, clearRetry]
  )

  const togglePlay = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    const item = currentItem ?? useRadioStore.getState().lastStation
    if (!item) return
    if (status === 'playing') {
      audio.pause()
      setStatus('idle')
      if ('mediaSession' in navigator) {
        navigator.mediaSession.playbackState = 'paused'
      }
    } else {
      playItem(item)
    }
  }, [status, currentItem, playItem])

  useEffect(() => {
    const audio = new Audio()
    audio.preload = 'none'
    audio.setAttribute('playsinline', 'true')
    audioRef.current = audio

    const onPlaying = () => {
      setStatus('playing')
      retryCountRef.current = 0
    }
    const onWaiting = () => setStatus('loading')
    const onError = () => {
      setStatus('error')
      if (retryCountRef.current < 3) {
        retryCountRef.current += 1
        clearRetry()
        retryTimerRef.current = window.setTimeout(() => {
          const item = currentItemRef.current
          if (item) playItem(item)
        }, 2000 * retryCountRef.current)
      }
    }
    const onStalled = () => {
      if (retryCountRef.current < 3) {
        retryCountRef.current += 1
        clearRetry()
        retryTimerRef.current = window.setTimeout(() => {
          const item = currentItemRef.current
          if (item) playItem(item)
        }, 2000 * retryCountRef.current)
      }
    }

    audio.addEventListener('playing', onPlaying)
    audio.addEventListener('waiting', onWaiting)
    audio.addEventListener('error', onError)
    audio.addEventListener('stalled', onStalled)

    return () => {
      audio.removeEventListener('playing', onPlaying)
      audio.removeEventListener('waiting', onWaiting)
      audio.removeEventListener('error', onError)
      audio.removeEventListener('stalled', onStalled)
      audio.pause()
      audio.src = ''
      audio.load()
      clearRetry()
    }
  }, [playItem, clearRetry])

  useEffect(() => {
    if (!('mediaSession' in navigator)) return
    navigator.mediaSession.setActionHandler('play', () => {
      const item = currentItemRef.current ?? useRadioStore.getState().lastStation
      if (item) playItem(item)
    })
    navigator.mediaSession.setActionHandler('pause', () => {
      const audio = audioRef.current
      if (audio) {
        audio.pause()
        setStatus('idle')
        navigator.mediaSession.playbackState = 'paused'
      }
    })
    navigator.mediaSession.setActionHandler('nexttrack', () => {
      window.dispatchEvent(new CustomEvent('radio-next'))
    })
    navigator.mediaSession.setActionHandler('previoustrack', () => {
      window.dispatchEvent(new CustomEvent('radio-prev'))
    })
    return () => {
      navigator.mediaSession.setActionHandler('play', null)
      navigator.mediaSession.setActionHandler('pause', null)
      navigator.mediaSession.setActionHandler('nexttrack', null)
      navigator.mediaSession.setActionHandler('previoustrack', null)
    }
  }, [playItem])

  return {
    status,
    currentItem,
    playItem,
    togglePlay,
    setVolume
  }
}