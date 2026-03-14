import { Home, Zap, Coffee, Car, RefreshCw, AlertTriangle } from 'lucide-react'
import { copFormatter } from '../../../utils/format'

// Type definitions for colors
export type ColorKey = 'blue' | 'purple' | 'orange' | 'emerald'

export interface PaymentItem {
  id: number
  name: string
  amount: number
  dueDate: number | null
  type: 'recurring' | 'scheduled' | 'variable'
  isCurrentMonth: boolean
  category?: string
  category_color?: ColorKey
}

const CATEGORY_COLORS = {
  blue: {
    icon: 'bg-blue-100 text-blue-600',
    text: 'text-blue-700',
    iconComponent: Home
  },
  purple: {
    icon: 'bg-purple-100 text-purple-600',
    text: 'text-purple-700',
    iconComponent: Zap
  },
  orange: {
    icon: 'bg-orange-100 text-orange-600',
    text: 'text-orange-700',
    iconComponent: Coffee
  },
  emerald: {
    icon: 'bg-emerald-100 text-emerald-600',
    text: 'text-emerald-700',
    iconComponent: Car
  }
} as const

const getValidColor = (category_color?: ColorKey): ColorKey =>
  category_color && ['blue', 'purple', 'orange', 'emerald'].includes(category_color)
    ? category_color
    : 'blue'

const TYPE_BADGE = {
  recurring: 'bg-secondary-100 text-secondary-500',
  scheduled: 'bg-primary-100 text-primary-700',
  variable: 'bg-accent-100 text-accent-700',
}

const TYPE_LABEL = {
  recurring: 'Recurrente',
  scheduled: 'Programado',
  variable: 'Variable',
}

interface PaymentCardProps {
  payment: PaymentItem
}

const PaymentCard = ({ payment }: PaymentCardProps) => {
  const isRecurring = payment.type === 'recurring'
  const isNonRecurring = !isRecurring
  const colorKey = getValidColor(payment.category_color)
  const colors = CATEGORY_COLORS[colorKey]
  const IconComponent = colors.iconComponent

  return (
    <div className={`flex items-center gap-3 p-3 rounded-lg border transition-shadow duration-200 hover:shadow-sm ${
      isNonRecurring
        ? 'bg-amber-50 border-amber-200'
        : 'bg-white border-secondary-200'
    }`}>
      {/* Date badge */}
      <div className={`shrink-0 w-11 h-11 rounded-lg flex flex-col items-center justify-center ${
        isNonRecurring ? 'bg-amber-100' : 'bg-secondary-100'
      }`}>
        {isRecurring ? (
          <RefreshCw size={16} className="text-secondary-500" />
        ) : (
          <>
            <span className={`text-base font-bold leading-none ${isNonRecurring ? 'text-amber-700' : 'text-secondary-700'}`}>
              {payment.dueDate}
            </span>
            <span className="text-xs text-secondary-400 leading-none mt-0.5">día</span>
          </>
        )}
      </div>

      {/* Category icon */}
      <div className={`shrink-0 p-2 rounded-full ${isNonRecurring ? 'bg-amber-100 text-amber-600' : colors.icon}`}>
        {isNonRecurring ? <AlertTriangle size={14} /> : <IconComponent size={14} />}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-secondary-900 truncate">{payment.name}</p>
        <p className={`text-xs truncate ${isNonRecurring ? 'text-amber-600' : colors.text}`}>
          {payment.category || 'Sin categoría'}
        </p>
      </div>

      {/* Amount + type */}
      <div className="shrink-0 text-right">
        <p className="text-sm font-semibold text-secondary-900">{copFormatter.format(payment.amount)}</p>
        <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${TYPE_BADGE[payment.type]}`}>
          {TYPE_LABEL[payment.type]}
        </span>
      </div>
    </div>
  )
}

export default PaymentCard
