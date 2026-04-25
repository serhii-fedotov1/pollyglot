import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { useAuthStore } from '@/stores/authStore'
import { Toaster } from '@/components/ui/sonner'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import ProtectedRoute from '@/components/layout/ProtectedRoute'
import AppLayout from '@/components/layout/AppLayout'
import LoginPage from '@/pages/LoginPage'
import SignupPage from '@/pages/SignupPage'
import ForgotPasswordPage from '@/pages/ForgotPasswordPage'
import DashboardPage from '@/pages/DashboardPage'
import CategoryPage from '@/pages/CategoryPage'
import PlayPage from '@/pages/PlayPage'
import ResultsPage from '@/pages/ResultsPage'
import MixedRoundSetupPage from '@/pages/MixedRoundSetupPage'
import MixedRoundResultsPage from '@/pages/MixedRoundResultsPage'
import SettingsPage from '@/pages/SettingsPage'

export default function App() {
  const { setUser } = useAuthStore()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user)
    })
    return unsubscribe
  }, [setUser])

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot" element={<ForgotPasswordPage />} />

          {/* Protected routes — wrapped in Header layout */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/category/:id" element={<CategoryPage />} />
              <Route path="/category/:id/play" element={<PlayPage />} />
              <Route path="/category/:id/play/results" element={<ResultsPage />} />
              <Route path="/play/mixed" element={<MixedRoundSetupPage />} />
              <Route path="/play/mixed/results" element={<MixedRoundResultsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster position="top-right" />
      </BrowserRouter>
    </ErrorBoundary>
  )
}
