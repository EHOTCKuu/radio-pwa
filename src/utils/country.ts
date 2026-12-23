const FLAG_OVERRIDES: Record<string, string> = {
  RU: '🇷🇺',
  US: '🇺🇸',
  GB: '🇬🇧',
  UK: '🇬🇧',
  FR: '🇫🇷',
  DE: '🇩🇪',
  IT: '🇮🇹',
  ES: '🇪🇸',
  UA: '🇺🇦',
  BY: '🇧🇾',
  KZ: '🇰🇿',
  JP: '🇯🇵',
  CN: '🇨🇳',
  KR: '🇰🇷',
  CA: '🇨🇦',
  AU: '🇦🇺',
  BR: '🇧🇷',
  NL: '🇳🇱',
  PL: '🇵🇱',
  TR: '🇹🇷',
  IN: '🇮🇳',
  SE: '🇸🇪',
  NO: '🇳🇴',
  FI: '🇫🇮',
  DK: '🇩🇰',
  CH: '🇨🇭',
  AT: '🇦🇹',
  CZ: '🇨🇿',
  GR: '🇬🇷'
}

export function countryCodeToFlag(code: string | undefined): string {
  if (!code) return '🌍'
  const upper = code.toUpperCase()
  if (FLAG_OVERRIDES[upper]) return FLAG_OVERRIDES[upper]
  if (!/^[A-Z]{2}$/.test(upper)) return '🌍'
  const base = 0x1f1e6
  const first = upper.charCodeAt(0) - 65 + base
  const second = upper.charCodeAt(1) - 65 + base
  return String.fromCodePoint(first, second)
}

const TINT: Record<string, string> = {
  RU: 'rgba(209, 49, 49, 0.28)',
  US: 'rgba(60, 80, 190, 0.28)',
  GB: 'rgba(60, 80, 190, 0.28)',
  FR: 'rgba(40, 80, 200, 0.28)',
  DE: 'rgba(220, 170, 40, 0.28)',
  IT: 'rgba(60, 160, 80, 0.28)',
  ES: 'rgba(200, 140, 30, 0.28)',
  UA: 'rgba(60, 140, 220, 0.28)',
  BY: 'rgba(180, 60, 60, 0.28)',
  KZ: 'rgba(60, 170, 200, 0.28)',
  JP: 'rgba(200, 60, 60, 0.28)',
  CN: 'rgba(220, 60, 60, 0.28)',
  KR: 'rgba(160, 80, 200, 0.28)',
  CA: 'rgba(200, 60, 60, 0.28)',
  AU: 'rgba(60, 130, 200, 0.28)',
  BR: 'rgba(60, 160, 80, 0.28)',
  NL: 'rgba(230, 120, 40, 0.28)',
  PL: 'rgba(200, 80, 120, 0.28)',
  TR: 'rgba(200, 60, 60, 0.28)',
  IN: 'rgba(230, 140, 40, 0.28)',
  SE: 'rgba(60, 120, 200, 0.28)',
  NO: 'rgba(200, 60, 80, 0.28)',
  FI: 'rgba(60, 140, 200, 0.28)',
  DK: 'rgba(200, 60, 80, 0.28)',
  CH: 'rgba(220, 60, 60, 0.28)',
  AT: 'rgba(200, 60, 60, 0.28)',
  CZ: 'rgba(60, 100, 200, 0.28)',
  GR: 'rgba(60, 130, 200, 0.28)'
}

export function countryTint(code: string | undefined): string | undefined {
  if (!code) return undefined
  return TINT[code.toUpperCase()]
}