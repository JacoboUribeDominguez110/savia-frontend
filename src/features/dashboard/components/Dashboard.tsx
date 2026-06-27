import FinancialSummary from './FinancialSummary'
import FinancialHero from './FinancialHero'
import MonthlySpendingCard from './MonthlySpendingCard'
import PocketsSummary from './PocketsSummary'
import PaymentSchedule from './PaymentSchedule/PaymentSchedule'
import FinancialTrendChart from './FinancialTrendChart'
import FinancialInsights from './FinancialInsights'

import { useDashboard } from '../hooks/useDashboard'

const Dashboard = () => {
    const { financialHero, financialSummary, monthlySpending, financialTrend, unnecessaryInsight, highestSpendingInsight, budgetAtRiskInsight, isLoading } = useDashboard()

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            <div className="lg:col-span-3">
                <FinancialHero data={financialHero} isLoading={isLoading} />
            </div>
            <div className="lg:col-span-1">
                <MonthlySpendingCard data={monthlySpending} isLoading={isLoading} />
            </div>
            <div className="lg:col-span-2">
                <FinancialTrendChart data={financialTrend} isLoading={isLoading} />
            </div>

            <div className="lg:col-span-3">
                <FinancialInsights unnecessaryInsight={unnecessaryInsight} highestSpendingInsight={highestSpendingInsight} budgetAtRiskInsight={budgetAtRiskInsight} />
            </div>

            <div className="lg:col-span-2 space-y-8">
                <FinancialSummary data={financialSummary} isLoading={isLoading} />
                <PaymentSchedule />
            </div>
            <div className="lg:col-span-1">
                <PocketsSummary />
            </div>

        </div>
    )
}

export default Dashboard
