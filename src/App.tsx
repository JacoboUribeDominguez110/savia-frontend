import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { Routes, Route, Navigate } from 'react-router-dom'

import type { AppDispatch } from './store'
import { fetchRecurringExpenses } from './store/slices/recurringExpensesSlice'
import { fetchSalary } from './store/slices/salarySlice'

import Header from './widgets/header/components/Header'
import Dashboard from './features/dashboard/components/Dashboard'
import RecurringExpenses from './components/RecurringExpenses/RecurringExpenses'
import Expenses from './features/expenses/components/Expenses'
import ChartsProvider from './features/charts/components/ChartsProvider'
import Pockets from './components/Pockets/Pockets'
import Debts from './features/debts/components/Debts'
import Goals from './components/Goals/Goals'
import Projections from './features/projections/components/Projections'
import Transactions from './features/transactions/components/Transactions'
import Families from './features/families/components/list/Families'
import FamilyDetail from './features/families/components/detail/FamilyDetail'
import QuickTransactionFAB from './features/quick_transaction/components/QuickTransactionFAB'
import Login from './features/auth/components/Login'
import ProtectedRoute from './features/auth/components/ProtectedRoute'
import { tokenStorage } from './features/auth/utils/token.storage'
import webServices from './utils/webservices'

function App() {
  const dispatch = useDispatch<AppDispatch>()

  useEffect(() => {
    webServices.setUnauthorizedHandler(() => {
      tokenStorage.remove()
      webServices.clearAuthToken()
      window.location.replace('/login')
    })

    dispatch(fetchRecurringExpenses())
    dispatch(fetchSalary())
  }, [dispatch])

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/*" element={
          <div className="min-h-screen bg-gradient-to-br from-secondary-50 to-primary-50">
            <Header />
            <QuickTransactionFAB />
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <Routes>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/shared" element={<RecurringExpenses />} />
                <Route path="/families" element={<Families />} />
                <Route path="/families/:id" element={<FamilyDetail />} />
                <Route path="/expenses" element={<Expenses />} />
                <Route path="/transactions" element={<Transactions />} />
                <Route path="/charts" element={<ChartsProvider />} />
                <Route path="/pockets" element={<Pockets />} />
                <Route path="/debts" element={<Debts />} />
                <Route path="/goals" element={<Goals />} />
                <Route path="/projections" element={<Projections />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </main>
          </div>
        } />
      </Route>
    </Routes>
  )
}

export default App
