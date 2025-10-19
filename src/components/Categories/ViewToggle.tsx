import { Calendar, CalendarDays } from 'lucide-react'

import { CATEGORY_VIEW_TYPES } from '../../types/categories'
import type { ViewType } from '../../types/categories'

interface ViewToggleProps {
  viewType: ViewType
  onViewChange: (view: ViewType) => void
}
const ViewToggle = ({ viewType, onViewChange }: ViewToggleProps) => {
  return (
    <div className="bg-secondary-100 rounded-lg p-1 flex">
      <button
        onClick={() => onViewChange(CATEGORY_VIEW_TYPES.MONTHLY)}
        className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
          viewType === CATEGORY_VIEW_TYPES.MONTHLY
            ? 'bg-white text-primary-600 shadow-sm'
            : 'text-secondary-600 hover:text-secondary-800'
        }`}
      >
        <Calendar size={16} />
        <span>Mensual</span>
      </button>
      <button
        onClick={() => onViewChange(CATEGORY_VIEW_TYPES.BIWEEKLY)}
        className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
          viewType === CATEGORY_VIEW_TYPES.BIWEEKLY
            ? 'bg-white text-primary-600 shadow-sm'
            : 'text-secondary-600 hover:text-secondary-800'
        }`}
      >
        <CalendarDays size={16} />
        <span>Quincenal</span>
      </button>
    </div>
  )
}

export default ViewToggle