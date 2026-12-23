const PRIVATE_HOSTS = [/^localhost$/i, /^127\./, /^10\./, /^192\.168\./, /^172\.(1[6-9]|2\d|3[01])\./]

export type UrlValidation = { ok: true } | { ok: false; reason: string }

export function validateStreamUrl(raw: string): UrlValidation {
  const value = raw.trim()
  if (!value) return { ok: false, reason: 'URL is empty' }
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return { ok: false, reason: 'Invalid URL' }
  }
  if (url.protocol !== 'https:') {
    return { ok: false, reason: 'Only https:// streams are supported' }
  }
  if (PRIVATE_HOSTS.some((rx) => rx.test(url.hostname))) {
    return { ok: false, reason: 'Private hosts are not allowed' }
  }
  return { ok: true }
}