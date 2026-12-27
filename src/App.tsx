import { useEffect, useRef, useState } from 'react'
import { useDispatch } from 'react-redux'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'

import type { AppDispatch } from './store'
import { fetchSalary } from './store/slices/salarySlice'

import Header from './widgets/header/components/Header'
import Dashboard from './features/dashboard/components/Dashboard'
import Expenses from './features/expenses/components/Expenses'
import ChartsProvider from './features/charts/components/ChartsProvider'
import SpendingHistory from './features/charts/components/SpendingHistory'
import Pockets from './components/Pockets/Pockets'
import Debts from './features/debts/components/Debts'
import Goals from './components/Goals/Goals'
import Projections from './features/projections/components/Projections'
import Transactions from './features/transactions/components/Transactions'
import Families from './features/families/components/list/Families'
import FamilyDetail from './features/families/components/detail/FamilyDetail'
import EventsList from './features/events/components/EventsList'
import Profile from './features/profile/components/Profile'
import Settings from './features/settings/components/Settings'
import OutingsFAB from './features/outings/components/OutingsFAB'
import DraftsPanel from './features/outings/components/DraftsPanel'
import Login from './features/auth/components/Login'
import ChangePasswordForced from './features/auth/components/ChangePasswordForced'
import ProtectedRoute from './features/auth/components/ProtectedRoute'
import InstallPrompt from './components/InstallPrompt'
import ServerWakeupOverlay from './components/ServerWakeupOverlay'
import AdminPanel from './features/admin/components/AdminPanel'
import FeedbackButton from './features/feedback/components/FeedbackButton'
import Reminders from './features/reminders/components/Reminders'
import { tokenStorage } from './features/auth/utils/token.storage'
import webServices from './utils/webservices'
import { clearCredentials } from './features/auth/store/auth.slice'
import { UserPreferencesProvider } from './features/profile/context/UserPreferencesContext'
import { ThemeProvider } from './features/settings/context/ThemeContext'

function App() {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const navigateRef = useRef(navigate)
  const isHandlingUnauth = useRef(false)
  const [isServerWakingUp, setIsServerWakingUp] = useState(false)

  useEffect(() => {
    navigateRef.current = navigate
  })

  useEffect(() => {
    webServices.setUnauthorizedHandler(() => {
      if (isHandlingUnauth.current) return
      isHandlingUnauth.current = true
      tokenStorage.remove()
      webServices.clearAuthToken()
      dispatch(clearCredentials())
      navigateRef.current('/login', { replace: true })
      setTimeout(() => { isHandlingUnauth.current = false }, 2000)
    })

    webServices.setSlowRequestHandler(() => setIsServerWakingUp(true))
    webServices.setRequestResumedHandler(() => setIsServerWakingUp(false))

    dispatch(fetchSalary())
  }, [dispatch]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
    <ServerWakeupOverlay visible={isServerWakingUp} />
    <InstallPrompt />
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/change-password" element={<ChangePasswordForced />} />
        <Route path="/*" element={
          <ThemeProvider>
          <UserPreferencesProvider>
          <div className="min-h-screen bg-gradient-to-br from-secondary-50 to-primary-50 dark:from-secondary-900 dark:to-secondary-800">
            <Header />
            <OutingsFAB />
            <FeedbackButton />
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-[calc(2rem+env(safe-area-inset-bottom))]">
              <Routes>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/families" element={<Families />} />
                <Route path="/families/:id" element={<FamilyDetail />} />
                <Route path="/expenses" element={<Expenses />} />
                <Route path="/transactions" element={<Transactions />} />
                <Route path="/charts" element={<ChartsProvider />} />
                <Route path="/history" element={<SpendingHistory />} />
                <Route path="/pockets" element={<Pockets />} />
                <Route path="/debts" element={<Debts />} />
                <Route path="/goals" element={<Goals />} />
                <Route path="/projections" element={<Projections />} />
                <Route path="/events" element={<EventsList />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/reminders" element={<Reminders />} />
                <Route path="/admin" element={<AdminPanel />} />
                <Route path="/drafts" element={<DraftsPanel />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </main>
          </div>
          </UserPreferencesProvider>
          </ThemeProvider>
        } />
      </Route>
    </Routes>
    </>
  )
}

export default App
