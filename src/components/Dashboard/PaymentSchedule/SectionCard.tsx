import { Calendar } from 'lucide-react'

import PaymentCard from './PaymentCard';

import type { PaymentItem } from './PaymentCard';

interface SectionCardProps {
  title: string
  payments: PaymentItem[]
  period: string
}

const SectionCard = ({ title, payments, period }: SectionCardProps) => {
  const total = payments.reduce((sum, payment) => sum + payment.amount, 0)
  
  return (
    <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="bg-primary/10 p-2 rounded-lg">
            <Calendar size={20} className="text-primary-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-secondary-900">{title}</h3>
            <p className="text-sm text-secondary-600">{period}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm text-secondary-500">Total período</p>
          <p className="text-2xl font-bold text-primary-600">${total.toLocaleString()}</p>
        </div>
      </div>
      
      <div className="space-y-3">
        {payments.length === 0 ? (
          <div className="text-center py-8">
            <Calendar size={48} className="mx-auto text-secondary-300 mb-4" />
            <p className="text-secondary-500">No hay pagos programados para este período</p>
          </div>
        ) : (
          payments.map(payment => (
            <PaymentCard key={`${payment.type}-${payment.id}`} payment={payment} />
          ))
        )}
      </div>
    </div>
  )
}

export default SectionCard