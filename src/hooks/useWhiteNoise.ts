import { useEffect, useRef, useState } from 'react'

export function useWhiteNoise() {
  const [on, setOn] = useState(false)
  const ctxRef = useRef<AudioContext | null>(null)
  const sourceRef = useRef<AudioBufferSourceNode | null>(null)
  const gainRef = useRef<GainNode | null>(null)

  const stop = () => {
    try {
      sourceRef.current?.stop()
      sourceRef.current?.disconnect()
      gainRef.current?.disconnect()
      ctxRef.current?.close()
    } catch (e) {
      void e
    }
    sourceRef.current = null
    gainRef.current = null
    ctxRef.current = null
    setOn(false)
  }

  const toggle = async () => {
    if (on) {
      stop()
      return
    }
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume()
      } catch (e) {
        void e
      }
    }
    const bufferSize = ctx.sampleRate * 2
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1
    }
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true
    const gain = ctx.createGain()
    gain.gain.value = 0.35
    source.connect(gain)
    gain.connect(ctx.destination)
    source.start()
    ctxRef.current = ctx
    sourceRef.current = source
    gainRef.current = gain
    setOn(true)
  }

  useEffect(() => {
    return () => {
      try {
        sourceRef.current?.stop()
        sourceRef.current?.disconnect()
        gainRef.current?.disconnect()
        ctxRef.current?.close()
      } catch (e) {
        void e
      }
    }
  }, [])

  return { on, toggle, stop }
}