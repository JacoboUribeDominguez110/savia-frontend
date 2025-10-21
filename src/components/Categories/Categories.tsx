import { useState } from 'react'
import { useSelector } from 'react-redux'

import { BarChart3, Calendar, TrendingUp } from 'lucide-react'

import CategoryCard from './CategoryCard'
import ViewToggle from './ViewToggle'
import { Skeleton } from 'primereact/skeleton'

import type { RootState } from '../../store'
import { type AllowedColor, type CategorySummary } from '../../types/categories'
import { CATEGORY_VIEW_TYPES, type ViewType } from '../../types/view';

const Categories = () => {
  const [viewType, setViewType] = useState<ViewType>(CATEGORY_VIEW_TYPES.MONTHLY)
  const { categories, loading, error } = useSelector((state: RootState) => state.categories)

  if (error) {
    console.error('Error fetching categories:', error)
  }

  const formattedCategories: CategorySummary[] = categories.map(category => {
    const monthlyTotal = category.expenses.reduce((sum, expense) => sum + expense.total, 0)
    return {
      id: category.id,
      name: category.name,
      color: category.color as AllowedColor,
      monthlyTotal,
      biweeklyTotal: monthlyTotal / 2,
      recurringCount: category.recurringCount,
      scheduledCount: category.scheduledCount,
      variableCount: category.variableCount,
      expenses: category.expenses
    }
  })

  const totalSpending = formattedCategories.reduce((sum, category) => {
    return sum + (viewType === CATEGORY_VIEW_TYPES.MONTHLY ? category.monthlyTotal : category.biweeklyTotal)
  }, 0)

  const largestCategory = formattedCategories.length > 0
    ? formattedCategories.reduce((prev, current) => {
        const prevAmount = viewType === CATEGORY_VIEW_TYPES.MONTHLY ? prev.monthlyTotal : prev.biweeklyTotal
        const currentAmount = viewType === CATEGORY_VIEW_TYPES.MONTHLY ? current.monthlyTotal : current.biweeklyTotal
        return currentAmount > prevAmount ? current : prev
      })
    : null

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-lg border border-secondary-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <Skeleton shape="circle" size="1.75rem" />
                <Skeleton width="15rem" height="1.5rem" />
              </div>
              <Skeleton width="25rem" height="1rem" />
            </div>
            <Skeleton width="10rem" height="2.5rem" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="col-span-2 bg-primary-50 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <Skeleton shape="circle" size="2.5rem" className="bg-primary-100" />
                <div className="flex-1">
                  <Skeleton width="8rem" height="0.875rem" className="mb-2" />
                  <Skeleton width="10rem" height="1.5rem" />
                </div>
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <Skeleton shape="circle" size="2.5rem" className="bg-blue-100" />
                <div className="flex-1">
                  <Skeleton width="6rem" height="0.875rem" className="mb-2" />
                  <Skeleton width="8rem" height="1.5rem" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-lg border-l-4 border-secondary-300 shadow-sm">
              <div className="bg-secondary-50 p-4 rounded-t-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Skeleton shape="circle" size="3rem" />
                    <div>
                      <Skeleton width="8rem" height="1.125rem" className="mb-2" />
                      <Skeleton width="10rem" height="0.875rem" />
                    </div>
                  </div>
                  <div className="text-right">
                    <Skeleton width="8rem" height="2rem" className="mb-1" />
                    <Skeleton width="6rem" height="0.875rem" />
                  </div>
                </div>
              </div>
              <div className="p-4">
                <Skeleton width="100%" height="2.5rem" className="mb-4" />
                <Skeleton width="100%" height="2.5rem" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="col-span-2 bg-primary-50 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary-100 rounded-lg">
                <TrendingUp className="text-primary-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-primary-600 font-medium">
                  Total {viewType === CATEGORY_VIEW_TYPES.MONTHLY ? 'Mensual' : 'Quincenal'}
                </p>
                <p className="text-xl font-bold text-primary-700">
                  ${totalSpending.toLocaleString()}
                </p>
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
                <p className="text-xl font-bold text-blue-700">
                  {largestCategory ? largestCategory.name : '---'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {formattedCategories.map((category) => (
          <CategoryCard
            key={category.id}
            category={category}
            viewType={viewType}
          />
        ))}
      </div>
    </div>
  )
}

export default Categories