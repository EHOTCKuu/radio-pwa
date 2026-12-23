export type Station = {
  stationuuid: string
  name: string
  url: string
  url_resolved: string
  favicon: string
  country: string
  countrycode: string
  tags: string
  bitrate: number
  codec: string
  lastcheckok: number
  lastchecktime?: string
}

export type CustomStation = {
  id: string
  name: string
  url: string
  country?: string | undefined
  countrycode?: string | undefined
}

export type Tab = 'favorites' | 'browse'

export type PlayerStatus = 'idle' | 'loading' | 'playing' | 'error'

export type ThemeMode = 'system' | 'dark' | 'light'

export type AccentColor =
  | 'gray'
  | 'red'
  | 'orange'
  | 'green'
  | 'blue'
  | 'purple'
  | 'pink'
  | 'cyan'

export type Quality = 'all' | 'low' | 'standard' | 'high' | 'bestFirst' | 'worstFirst'