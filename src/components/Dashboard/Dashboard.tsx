import FinancialSummary from './FinancialSummary'
import PaymentSchedule from './PaymentSchedule/PaymentSchedule'

const Dashboard = () => {
  return (
    <div className="space-y-8">
      <FinancialSummary />
      <PaymentSchedule />
    </div>
  )
}

export default Dashboard