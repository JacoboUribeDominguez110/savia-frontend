import { Calendar } from 'lucide-react'
import PaymentCard from './PaymentCard'
import type { PaymentItem } from './PaymentCard'
import { useUserPreferences } from '../../../profile/context/UserPreferencesContext'

interface SectionCardProps {
  title: string
  payments: PaymentItem[]
  period: string
}

const sortByDueDate = (payments: PaymentItem[]): PaymentItem[] =>
  [...payments].sort((a, b) => {
    if (a.dueDate === null) return 1
    if (b.dueDate === null) return -1
    return a.dueDate - b.dueDate
  })

const SectionCard = ({ title, payments, period }: SectionCardProps) => {
  const { formatCurrency } = useUserPreferences()
  const total = payments.reduce((sum, p) => sum + p.amount, 0)
  const sorted = sortByDueDate(payments)

  return (
    <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="bg-primary-100 dark:bg-primary-900/30 p-2 rounded-lg">
            <Calendar size={18} className="text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-secondary-900 dark:text-white">{title}</h3>
            <p className="text-xs text-secondary-500 dark:text-secondary-400">{period}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">Total</p>
          <p className="text-xl font-bold text-accent-600 dark:text-accent-400">{formatCurrency(total)}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs text-secondary-400 dark:text-secondary-500">
          {payments.length} pago{payments.length !== 1 ? 's' : ''}
        </span>
        <div className="flex-1 h-px bg-secondary-100 dark:bg-secondary-700" />
      </div>

      <div className="space-y-2">
        {sorted.length === 0 ? (
          <div className="text-center py-8">
            <Calendar size={36} className="mx-auto text-secondary-300 dark:text-secondary-600 mb-3" />
            <p className="text-sm text-secondary-400 dark:text-secondary-500">Sin pagos para este período</p>
          </div>
        ) : (
          sorted.map(payment => (
            <PaymentCard key={`${payment.type}-${payment.id}`} payment={payment} />
          ))
        )}
      </div>
    </div>
  )
}

export default SectionCard
