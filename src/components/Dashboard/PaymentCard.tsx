import { Clock, CheckCircle, Home, Zap, Coffee, Car } from 'lucide-react'

// Type definitions for colors
export type ColorKey = 'blue' | 'purple' | 'orange' | 'emerald'

export interface PaymentItem {
  id: number
  name: string
  amount: number
  dueDate: number
  type: 'recurring' | 'scheduled' | 'variable'
  isCurrentMonth: boolean
  category?: string
  category_color?: ColorKey
}

// 4-color palette for category visualization
const CATEGORY_COLORS = {
  blue: {
    bg: 'bg-blue-50',
    border: 'border-l-blue-500',
    text: 'text-blue-700',
    icon: 'bg-blue-100 text-blue-600',
    iconComponent: Home
  },
  purple: {
    bg: 'bg-purple-50', 
    border: 'border-l-purple-500',
    text: 'text-purple-700',
    icon: 'bg-purple-100 text-purple-600',
    iconComponent: Zap
  },
  orange: {
    bg: 'bg-orange-50',
    border: 'border-l-orange-500', 
    text: 'text-orange-700',
    icon: 'bg-orange-100 text-orange-600',
    iconComponent: Coffee
  },
  emerald: {
    bg: 'bg-emerald-50',
    border: 'border-l-emerald-500',
    text: 'text-emerald-700', 
    icon: 'bg-emerald-100 text-emerald-600',
    iconComponent: Car
  }
} as const

// Fallback to blue color if category_color is not provided or invalid
const getValidColor = (category_color?: ColorKey): ColorKey => {
  return category_color && ['blue', 'purple', 'orange', 'emerald'].includes(category_color) 
    ? category_color 
    : 'blue'
}

interface PaymentCardProps {
  payment: PaymentItem
}

const PaymentCard = ({ payment }: PaymentCardProps) => {
  const colorKey = getValidColor(payment.category_color)
  const colors = CATEGORY_COLORS[colorKey]
  const IconComponent = colors.iconComponent

  return (
    <div className={`p-4 rounded-lg border-l-4 transition-colors duration-200 hover:shadow-md ${colors.bg} ${colors.border}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg ${colors.icon}`}>
            <IconComponent size={16} />
          </div>
          <div>
            <h4 className="font-medium text-secondary-900">{payment.name}</h4>
            <div className="flex items-center space-x-2">
              <span className={`text-sm font-medium ${colors.text}`}>
                {payment.category || 'Sin categoría'}
              </span>
              {payment.isCurrentMonth ? (
                <CheckCircle className="w-3 h-3 text-success" />
              ) : (
                <Clock className="w-3 h-3 text-warning" />
              )}
            </div>
            <p className="text-xs text-secondary-500 mt-1">
              {payment.type === 'recurring' ? 'Gasto Recurrente' : `Vence el ${payment.dueDate}`}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-semibold text-secondary-900">
            ${payment.amount.toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  )
}

export default PaymentCard