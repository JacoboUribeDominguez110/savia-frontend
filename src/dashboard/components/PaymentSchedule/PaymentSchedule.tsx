import { useSelector } from 'react-redux'
import type { RootState } from '../../../store'

import SectionCard from './SectionCard'

import type { PaymentItem, ColorKey } from './PaymentCard'

const PaymentSchedule = () => {
  const { scheduledExpenses, variableExpenses } = useSelector((state: RootState) => state.expenses)

  const processPayments = (): { firstHalf: PaymentItem[], secondHalf: PaymentItem[] } => {
    const firstHalf: PaymentItem[] = []
    const secondHalf: PaymentItem[] = []

    scheduledExpenses.forEach(expense => {
      const paymentItem: PaymentItem = {
        id: expense.id,
        name: expense.name,
        amount: parseFloat((parseFloat(expense.amount) / 2).toFixed(2).toString()),
        dueDate: expense.due_day,
        type: !expense.due_day ? 'recurring' : 'scheduled',
        isCurrentMonth: true,
        category: expense.expense_type_name,
        category_color: expense.category_color as ColorKey
      }

      if (!paymentItem.dueDate || paymentItem.dueDate < 15) {
        firstHalf.push(paymentItem)
      }
      if (!paymentItem.dueDate || paymentItem.dueDate >= 15) {
        secondHalf.push(paymentItem)
      }
    })

    const paymentCounter = 2

    variableExpenses.forEach(expense => {
      const paymentItem: PaymentItem = {
        id: expense.id,
        name: expense.name,
        amount: parseFloat((((parseFloat(expense.unit_value) * (expense.participants.length || 1)) / paymentCounter)).toFixed(2).toString()),
        dueDate: expense.expense_date ? new Date(expense.expense_date).getDate() : null,
        type: !expense.expense_date ? 'recurring' : 'variable',
        isCurrentMonth: true,
        category: expense.expense_type_name,
        category_color: expense.category_color as ColorKey
      }
      if (!paymentItem.dueDate || paymentItem.dueDate < 15) {
        firstHalf.push(paymentItem)
      }
      if (!paymentItem.dueDate || paymentItem.dueDate >= 15) {
        secondHalf.push(paymentItem)
      }
    })

    return { firstHalf, secondHalf }
  }

  const { firstHalf, secondHalf } = processPayments()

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
