import { useEffect } from 'react'
import { useRadioStore } from '../store/radioStore'

export function useTheme() {
  const themeMode = useRadioStore((s) => s.themeMode)
  const accent = useRadioStore((s) => s.accent)

  useEffect(() => {
    const root = document.documentElement
    const media = window.matchMedia('(prefers-color-scheme: light)')

    const apply = () => {
      const resolved =
        themeMode === 'system' ? (media.matches ? 'light' : 'dark') : themeMode
      root.dataset.theme = resolved
      root.dataset.accent = accent
      const themeMeta = document.querySelector('meta[name="theme-color"]')
      if (themeMeta) {
        themeMeta.setAttribute('content', resolved === 'light' ? '#ffffff' : '#000000')
      }
    }

    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [themeMode, accent])
}