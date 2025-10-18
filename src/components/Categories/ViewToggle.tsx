import { Calendar, CalendarDays } from 'lucide-react'
import type { ViewToggleProps } from './types'

const ViewToggle = ({ viewType, onViewChange }: ViewToggleProps) => {
  return (
    <div className="bg-secondary-100 rounded-lg p-1 flex">
      <button
        onClick={() => onViewChange('monthly')}
        className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
          viewType === 'monthly'
            ? 'bg-white text-primary-600 shadow-sm'
            : 'text-secondary-600 hover:text-secondary-800'
        }`}
      >
        <Calendar size={16} />
        <span>Mensual</span>
      </button>
      <button
        onClick={() => onViewChange('biweekly')}
        className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
          viewType === 'biweekly'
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