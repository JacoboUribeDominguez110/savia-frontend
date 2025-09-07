import { useSelector } from 'react-redux'
import { Calendar, Clock, CheckCircle } from 'lucide-react'
import type { RootState } from '../../store'

interface PaymentItem {
  id: number
  name: string
  amount: number
  dueDate: number
  type: 'recurring' | 'scheduled'
  isCurrentMonth: boolean
}

const PaymentSchedule = () => {
  const { categories: recurringExpenses } = useSelector((state: RootState) => state.recurringExpenses)
  const { scheduledExpenses } = useSelector((state: RootState) => state.expenses)

  const currentDate = new Date()
  const currentMonth = currentDate.getMonth()
  const currentYear = currentDate.getFullYear()

  const processPayments = (): { firstHalf: PaymentItem[], secondHalf: PaymentItem[] } => {
    const firstHalf: PaymentItem[] = []
    const secondHalf: PaymentItem[] = []

    // Process recurring expenses (all go to first half, 1-15)
    recurringExpenses.forEach(expense => {
      const paymentItem: PaymentItem = {
        id: expense.id,
        name: expense.category_name,
        amount: parseFloat((parseFloat(expense.value) / 2).toFixed(2).toString()),
        dueDate: 1, // All recurring expenses are paid in first half
        type: 'recurring',
        isCurrentMonth: true // Recurring expenses are always current month
      }
      firstHalf.push(paymentItem)
    })

    // Process scheduled expenses
    scheduledExpenses.forEach(expense => {
      const paymentItem: PaymentItem = {
        id: expense.id,
        name: expense.name,
        amount: parseFloat(expense.amount),
        dueDate: expense.due_day,
        type: 'scheduled',
        isCurrentMonth: true // For now, assuming current month - this could be enhanced
      }
      firstHalf.push(paymentItem)
      secondHalf.push(paymentItem)
    })

    return { firstHalf, secondHalf }
  }

  const { firstHalf, secondHalf } = processPayments()

  const PaymentCard = ({ payment }: { payment: PaymentItem }) => (
    <div className={`p-4 rounded-lg border-l-4 transition-colors duration-200 ${
      payment.isCurrentMonth 
        ? 'border-l-success bg-success/5 hover:bg-success/10' 
        : 'border-l-warning bg-warning/5 hover:bg-warning/10'
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg ${
            payment.isCurrentMonth 
              ? 'bg-success/10 text-success' 
              : 'bg-warning/10 text-warning'
          }`}>
            {payment.isCurrentMonth ? <CheckCircle size={16} /> : <Clock size={16} />}
          </div>
          <div>
            <h4 className="font-medium text-secondary-900">{payment.name}</h4>
            <p className="text-sm text-secondary-500">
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

  const SectionCard = ({ title, payments, period }: { title: string, payments: PaymentItem[], period: string }) => {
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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-secondary-900 mb-2">Calendario de Pagos</h2>
        <p className="text-secondary-600">
          Pagos organizados por períodos del mes con indicadores de vencimiento
        </p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard 
          title="Primera Quincena" 
          payments={firstHalf}
          period="Del 1 al 15"
        />
        
        <SectionCard 
          title="Segunda Quincena" 
          payments={secondHalf}
          period="Del 15 al fin de mes"
        />
      </div>
    </div>
  )
}

export default PaymentSchedule