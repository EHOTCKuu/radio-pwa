import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App'
import './index.css'

const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    const ok = window.confirm('New version available. Update now?')
    if (ok) updateSW(true)
  }
})

createRoot(document.getElementById('root')!).render(<App />)