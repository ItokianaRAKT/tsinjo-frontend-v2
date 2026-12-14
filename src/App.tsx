import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { MainLayout } from './components/layout/MainLayout'
import { BasketDetailPage } from './pages/BasketDetailPage'
import { ExplorerPage } from './pages/ExplorerPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { MerchantDashboardPage } from './pages/MerchantDashboardPage'
import { MerchantPage } from './pages/MerchantPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ProfilePage } from './pages/ProfilePage'
import { RegisterPage } from './pages/RegisterPage'
import { ReservationsPage } from './pages/ReservationsPage'
import { VerifyPhonePage } from './pages/VerifyPhonePage'

/**
 * Routage de l’application : une structure globale (`MainLayout`) qui
 * enchaîne en-tête, page et pied de page.
 */
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/explorer" element={<ExplorerPage />} />
          <Route path="/offers/:id" element={<BasketDetailPage />} />
          <Route path="/reservations" element={<ReservationsPage />} />
          <Route path="/merchant" element={<MerchantDashboardPage />} />
          <Route path="/merchants/:id" element={<MerchantPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route element={<MainLayout bare />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify-phone" element={<VerifyPhonePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
