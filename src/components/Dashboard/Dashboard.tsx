import FinancialSummary from './FinancialSummary'
import PaymentSchedule from './PaymentSchedule/PaymentSchedule'
import PocketsSummary from '../../dashboard/components/PocketsSummary'

const Dashboard = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-8">
        <FinancialSummary />
      </div>
      <div className="lg:col-span-1 relative">
        <div className="lg:absolute lg:inset-0">
          <PocketsSummary />
        </div>
      </div>
      <div className="lg:col-span-3">
        <PaymentSchedule />
      </div>
    </div>
  )
}

export default Dashboard