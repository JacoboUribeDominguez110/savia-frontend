import FinancialHero from './FinancialHero'
import MonthlySpendingCard from './MonthlySpendingCard'
import PocketsSummary from './PocketsSummary'
import PaymentSchedule from './PaymentSchedule/PaymentSchedule'
import FinancialTrendChart from './FinancialTrendChart'
import FinancialInsights from './FinancialInsights'
import EmergencyFundWidget from './EmergencyFundWidget'
import SavingsStreakWidget from './SavingsStreakWidget'
import OutingReminder from '../../outings/components/OutingReminder'

import { useDashboard } from '../hooks/useDashboard'

const Dashboard = () => {
    const { financialHero, monthlySpending, financialTrend, unnecessaryInsight, highestSpendingInsight, budgetAtRiskInsight, isLoading } = useDashboard()

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            <div className="lg:col-span-3">
                <OutingReminder />
            </div>

            <div className="lg:col-span-3">
                <FinancialHero data={financialHero} isLoading={isLoading} />
            </div>

            <div className="lg:col-span-2">
                <EmergencyFundWidget />
            </div>

            <div className="lg:col-span-1">
                <SavingsStreakWidget />
            </div>

            <div className="lg:col-span-3">
                <PaymentSchedule />
            </div>

            <div className="lg:col-span-3">
                <PocketsSummary />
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

        </div>
    )
}

export default Dashboard
