import FinancialSummary from './FinancialSummary'
import PaymentSchedule from './PaymentSchedule'

const Dashboard = () => {
  return (
    <div className="space-y-8">
      {/* Financial Summary */}
      <FinancialSummary />

      {/* Payment Schedule */}
      <PaymentSchedule />
    </div>
  )
}

export default Dashboard