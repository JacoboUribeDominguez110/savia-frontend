import { useState, useEffect } from 'react'
import { useDispatch } from 'react-redux'

import { TrendingUp, Home, Receipt, BarChart3 } from 'lucide-react'

import type { AppDispatch } from './store'
import { fetchRecurringExpenses } from './store/slices/recurringExpensesSlice'
import { fetchExpenses } from './store/slices/expensesSlice'
import { fetchSalary } from './store/slices/salarySlice'
import { fetchCategories } from './store/slices/categoriesSlice'

import Header from './components/layout/Header'
import Dashboard from './components/dashboard/Dashboard'
import Presupuesto from './components/Presupuesto'
import RecurringExpenses from './components/RecurringExpenses/RecurringExpenses'
import Expenses from './components/Expenses/Expenses'
import Categories from './components/Categories/Categories'

enum TabKeys {
  DASHBOARD = 'dashboard',
  TRANSACTIONS = 'transactions',
  BUDGET = 'budget',
  RECURRING_EXPENSES = 'recurringExpenses',
  EXPENSES = 'expenses',
  CATEGORIES = 'categories'
}

const TAB_COMPONENTS = {
  [TabKeys.DASHBOARD]: Dashboard,
  [TabKeys.TRANSACTIONS]: null,
  [TabKeys.BUDGET]: Presupuesto,
  [TabKeys.RECURRING_EXPENSES]: RecurringExpenses,
  [TabKeys.EXPENSES]: Expenses,
  [TabKeys.CATEGORIES]: Categories
} as const

function App() {
  const [activeTab, setActiveTab] = useState<TabKeys>(TabKeys.DASHBOARD)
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
            <button 
              className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors duration-200 ${
                activeTab === TabKeys.DASHBOARD 
                  ? 'border-primary-500 text-primary-600 bg-primary-50' 
                  : 'border-transparent text-secondary-600 hover:text-secondary-900 hover:bg-secondary-50'
              }`}
              onClick={() => setActiveTab(TabKeys.DASHBOARD)}
            >
              <TrendingUp size={18} />
              <span>Dashboard</span>
            </button>
            {/* <button 
              className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors duration-200 ${
                activeTab === 'transactions' 
                  ? 'border-primary-500 text-primary-600 bg-primary-50' 
                  : 'border-transparent text-secondary-600 hover:text-secondary-900 hover:bg-secondary-50'
              }`}
              onClick={() => setActiveTab('transactions')}
            >
              <CreditCard size={18} />
              <span>Transacciones</span>
            </button> */}
            {/* <button 
              className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors duration-200 ${
                activeTab === 'budget' 
                  ? 'border-primary-500 text-primary-600 bg-primary-50' 
                  : 'border-transparent text-secondary-600 hover:text-secondary-900 hover:bg-secondary-50'
              }`}
              onClick={() => setActiveTab('budget')}
            >
              <Wallet size={18} />
              <span>Presupuesto</span>
            </button> */}
            <button 
              className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors duration-200 ${
                activeTab === TabKeys.RECURRING_EXPENSES 
                  ? 'border-primary-500 text-primary-600 bg-primary-50' 
                  : 'cursor-pointer border-transparent text-secondary-600 hover:text-secondary-900 hover:bg-secondary-50'
              }`}
              onClick={() => setActiveTab(TabKeys.RECURRING_EXPENSES)}
            >
              <Home size={18} />
              <span>Gastos Compartidos</span>
            </button>
            <button 
              className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors duration-200 ${
                activeTab === TabKeys.EXPENSES 
                  ? 'border-primary-500 text-primary-600 bg-primary-50' 
                  : 'border-transparent text-secondary-600 hover:text-secondary-900 hover:bg-secondary-50'
              }`}
              onClick={() => setActiveTab(TabKeys.EXPENSES)}
            >
              <Receipt size={18} />
              <span>Otros gastos</span>
            </button>
            <button 
              className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors duration-200 ${
                activeTab === TabKeys.CATEGORIES 
                  ? 'border-primary-500 text-primary-600 bg-primary-50' 
                  : 'border-transparent text-secondary-600 hover:text-secondary-900 hover:bg-secondary-50'
              }`}
              onClick={() => setActiveTab(TabKeys.CATEGORIES)}
            >
              <BarChart3 size={18} />
              <span>Categorías</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {(() => {
          const ActiveComponent = TAB_COMPONENTS[activeTab]
          return ActiveComponent ? <ActiveComponent /> : null
        })()}
      </main>
    </div>
  )
}

export default App
