import { useState } from 'react'
import { BarChart3, Calendar, CreditCard, TrendingUp } from 'lucide-react'

import CategoryCard from './CategoryCard'
import ViewToggle from './ViewToggle'

import type { ViewType } from '../../types/recurring-expenses'
import type { CategorySummary, ExpenseItem } from './types'

// Mock data - follows existing expense patterns with color coding
const MOCK_CATEGORY_DATA: CategorySummary[] = [
  {
    id: 1,
    name: 'Vivienda',
    color: 'blue',
    monthlyTotal: 1200000,
    biweeklyTotal: 600000,
    expenses: [
      { id: 1, name: 'Arriendo', amount: 800000, dueDate: 1, isRecurring: true },
      { id: 2, name: 'Servicios Públicos', amount: 250000, dueDate: 15, isRecurring: true },
      { id: 3, name: 'Internet', amount: 85000, dueDate: 10, isRecurring: true },
      { id: 4, name: 'Administración', amount: 65000, dueDate: 5, isRecurring: true }
    ]
  },
  {
    id: 2,
    name: 'Transporte',
    color: 'emerald',
    monthlyTotal: 450000,
    biweeklyTotal: 225000,
    expenses: [
      { id: 5, name: 'Gasolina', amount: 200000, dueDate: 1, isRecurring: false },
      { id: 6, name: 'Transporte Público', amount: 120000, dueDate: 15, isRecurring: true },
      { id: 7, name: 'Mantenimiento Vehículo', amount: 130000, dueDate: 20, isRecurring: false }
    ]
  },
  {
    id: 3,
    name: 'Alimentación',
    color: 'orange',
    monthlyTotal: 580000,
    biweeklyTotal: 290000,
    expenses: [
      { id: 8, name: 'Mercado Semanal', amount: 180000, dueDate: 1, isRecurring: false },
      { id: 9, name: 'Mercado Quincenal', amount: 180000, dueDate: 15, isRecurring: false },
      { id: 10, name: 'Restaurantes', amount: 120000, dueDate: 10, isRecurring: false },
      { id: 11, name: 'Productos de Limpieza', amount: 100000, dueDate: 25, isRecurring: false }
    ]
  },
  {
    id: 4,
    name: 'Entretenimiento',
    color: 'purple',
    monthlyTotal: 320000,
    biweeklyTotal: 160000,
    expenses: [
      { id: 12, name: 'Netflix', amount: 45000, dueDate: 15, isRecurring: true },
      { id: 13, name: 'Spotify', amount: 25000, dueDate: 10, isRecurring: true },
      { id: 14, name: 'Cine y Salidas', amount: 150000, dueDate: 1, isRecurring: false },
      { id: 15, name: 'Videojuegos', amount: 100000, dueDate: 20, isRecurring: false }
    ]
  }
]

const CategoryVisualizer = () => {
  const [viewType, setViewType] = useState<ViewType>('monthly')
  
  const totalSpending = MOCK_CATEGORY_DATA.reduce((sum, category) => {
    return sum + (viewType === 'monthly' ? category.monthlyTotal : category.biweeklyTotal)
  }, 0)

  const largestCategory = MOCK_CATEGORY_DATA.reduce((prev, current) => {
    const prevAmount = viewType === 'monthly' ? prev.monthlyTotal : prev.biweeklyTotal
    const currentAmount = viewType === 'monthly' ? current.monthlyTotal : current.biweeklyTotal
    return currentAmount > prevAmount ? current : prev
  })

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="bg-white rounded-lg border border-secondary-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-secondary-900 flex items-center space-x-2">
              <BarChart3 className="text-primary-600" size={28} />
              <span>Visualizador de Categorías</span>
            </h1>
            <p className="text-secondary-600 mt-1">
              Análisis detallado de gastos organizados por categorías con indicadores visuales
            </p>
          </div>
          <ViewToggle viewType={viewType} onViewChange={setViewType} />
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-primary-50 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary-100 rounded-lg">
                <TrendingUp className="text-primary-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-primary-600 font-medium">
                  Total {viewType === 'monthly' ? 'Mensual' : 'Quincenal'}
                </p>
                <p className="text-xl font-bold text-primary-700">
                  ${totalSpending.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-accent-50 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-accent-100 rounded-lg">
                <CreditCard className="text-accent-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-accent-600 font-medium">Categorías Activas</p>
                <p className="text-xl font-bold text-accent-700">{MOCK_CATEGORY_DATA.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Calendar className="text-blue-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-blue-600 font-medium">Mayor Gasto</p>
                <p className="text-xl font-bold text-blue-700">{largestCategory.name}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {MOCK_CATEGORY_DATA.map((category) => (
          <CategoryCard 
            key={category.id} 
            category={category} 
            viewType={viewType}
          />
        ))}
      </div>

      {/* Footer Insights */}
      <div className="bg-white rounded-lg border border-secondary-200 p-6">
        <h3 className="text-lg font-semibold text-secondary-900 mb-4">Insights Rápidos</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-secondary-50 rounded-lg p-4">
            <h4 className="font-medium text-secondary-800">Distribución por Tipo</h4>
            <div className="mt-2 space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-secondary-600">Gastos Recurrentes</span>
                <span className="text-secondary-900">
                  {Math.round((MOCK_CATEGORY_DATA.reduce((sum, cat) => sum + cat.expenses.filter(e => e.isRecurring).length, 0) / MOCK_CATEGORY_DATA.reduce((sum, cat) => sum + cat.expenses.length, 0)) * 100)}%
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-secondary-600">Gastos Variables</span>
                <span className="text-secondary-900">
                  {Math.round((MOCK_CATEGORY_DATA.reduce((sum, cat) => sum + cat.expenses.filter(e => !e.isRecurring).length, 0) / MOCK_CATEGORY_DATA.reduce((sum, cat) => sum + cat.expenses.length, 0)) * 100)}%
                </span>
              </div>
            </div>
          </div>
          <div className="bg-secondary-50 rounded-lg p-4">
            <h4 className="font-medium text-secondary-800">Promedio por Categoría</h4>
            <p className="text-2xl font-bold text-secondary-900 mt-2">
              ${Math.round(totalSpending / MOCK_CATEGORY_DATA.length).toLocaleString()}
            </p>
            <p className="text-sm text-secondary-600">
              {viewType === 'monthly' ? 'por mes' : 'por quincena'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CategoryVisualizer