import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { Routes, Route, Navigate } from 'react-router-dom'

import type { AppDispatch } from './store'
import { fetchRecurringExpenses } from './store/slices/recurringExpensesSlice'
import { fetchExpenses } from './store/slices/expensesSlice'
import { fetchSalary } from './store/slices/salarySlice'
import { fetchCategories } from './store/slices/categoriesSlice'

import Header from './components/layout/Header'
import Dashboard from './components/dashboard/Dashboard'
import RecurringExpenses from './components/RecurringExpenses/RecurringExpenses'
import Expenses from './components/Expenses/Expenses'
import Categories from './components/Categories/Categories'
import ChartsProvider from './charts/components/ChartsProvider'
import Pockets from './components/Pockets/Pockets'
import Debts from './components/Debts/Debts'
import Goals from './components/Goals/Goals'
import Projections from './projections/components/Projections'
import Transactions from './transactions/components/Transactions'
import QuickTransactionFAB from './quick_transaction/components/QuickTransactionFAB'

function App() {
  const dispatch = useDispatch<AppDispatch>()

  useEffect(() => {
    dispatch(fetchRecurringExpenses())
    dispatch(fetchExpenses())
    dispatch(fetchSalary())
    dispatch(fetchCategories())
  }, [dispatch])

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-50 to-primary-50">
      <Header />

      <QuickTransactionFAB />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/shared" element={<RecurringExpenses />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/categories" element={<Categories />} />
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
  )
}

export default App
