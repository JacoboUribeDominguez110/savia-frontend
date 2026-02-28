import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { NavLink, Routes, Route, Navigate } from 'react-router-dom'

import { TrendingUp, Home, Receipt, BarChart3 } from 'lucide-react'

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

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors duration-200 ${
    isActive
      ? 'border-primary-500 text-primary-600 bg-primary-50'
      : 'border-transparent text-secondary-600 hover:text-secondary-900 hover:bg-secondary-50'
  }`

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

      <nav className="bg-white border-b border-secondary-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1">
            <NavLink to="/dashboard" className={navLinkClass}>
              <TrendingUp size={18} />
              <span>Dashboard</span>
            </NavLink>
            <NavLink to="/gastos-compartidos" className={navLinkClass}>
              <Home size={18} />
              <span>Gastos Compartidos</span>
            </NavLink>
            <NavLink to="/otros-gastos" className={navLinkClass}>
              <Receipt size={18} />
              <span>Otros gastos</span>
            </NavLink>
            <NavLink to="/categorias" className={navLinkClass}>
              <BarChart3 size={18} />
              <span>Categorías</span>
            </NavLink>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/gastos-compartidos" element={<RecurringExpenses />} />
          <Route path="/otros-gastos" element={<Expenses />} />
          <Route path="/categorias" element={<Categories />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
