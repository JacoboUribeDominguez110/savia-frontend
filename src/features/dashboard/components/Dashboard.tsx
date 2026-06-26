import FinancialSummary from './FinancialSummary'
import FinancialHero from './FinancialHero'
import MonthlySpendingCard from './MonthlySpendingCard'
import PocketsSummary from './PocketsSummary'
import PaymentSchedule from './PaymentSchedule/PaymentSchedule'
import FinancialTrendChart from './FinancialTrendChart'

import { useDashboard } from '../hooks/useDashboard'

const Dashboard = () => {
    const { balance, salary, monthlySpending, financialTrend, isLoading } = useDashboard()

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-3">
                <FinancialHero balance={balance} salary={salary} isLoading={isLoading} />
            </div>
            <div className="lg:col-span-2 space-y-8">
                <FinancialSummary />
                <MonthlySpendingCard data={monthlySpending} isLoading={isLoading} />
            </div>
            <div className="lg:col-span-1">
                <PocketsSummary />
            </div>
            <div className="lg:col-span-3">
                <FinancialTrendChart data={financialTrend} isLoading={isLoading} />
            </div>
            <div className="lg:col-span-3">
                <PaymentSchedule />
            </div>
        </div>
    )
}

export default Dashboard
