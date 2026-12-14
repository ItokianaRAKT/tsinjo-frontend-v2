import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/make-base.css'
import './styles/make-pages.css'
import './styles/system.css'
import './styles/home.css'
import './styles/explorer.css'
import './styles/offers.css'
import './styles/auth.css'
import App from './App.tsx'
import { ApiError } from './lib/apiError'
import { useAuthStore } from './store/useAuthStore'

// Session persistée : rafraîchit le profil (et les jetons) au démarrage.
const auth = useAuthStore.getState()
if (auth.accessToken !== null) {
  void auth.fetchMe().catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 401) auth.clearAuth()
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
