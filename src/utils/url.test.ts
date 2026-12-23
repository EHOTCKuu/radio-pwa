import { describe, it, expect } from 'vitest'
import { validateStreamUrl } from './url'

describe('validateStreamUrl', () => {
  it('accepts https url', () => {
    expect(validateStreamUrl('https://stream.example.com/radio')).toEqual({ ok: true })
  })

  it('rejects http', () => {
    const r = validateStreamUrl('http://stream.example.com/radio')
    expect(r.ok).toBe(false)
  })

  it('rejects invalid', () => {
    expect(validateStreamUrl('not a url').ok).toBe(false)
    expect(validateStreamUrl('').ok).toBe(false)
  })

  it('rejects private hosts', () => {
    expect(validateStreamUrl('https://localhost/radio').ok).toBe(false)
    expect(validateStreamUrl('https://192.168.1.10/radio').ok).toBe(false)
    expect(validateStreamUrl('https://10.0.0.1/radio').ok).toBe(false)
  })
})