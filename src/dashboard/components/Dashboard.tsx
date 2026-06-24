import FinancialSummary from './FinancialSummary'
import FinancialHero from './FinancialHero'
import PocketsSummary from './PocketsSummary'
import PaymentSchedule from '../../components/dashboard/PaymentSchedule/PaymentSchedule'

import { useDashboard } from '../hooks/useDashboard'

const Dashboard = () => {
    const { balance, salary, isLoading } = useDashboard()

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-3">
                <FinancialHero balance={balance} salary={salary} isLoading={isLoading} />
            </div>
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
