import FinancialHero from './FinancialHero'
import MonthlySpendingCard from './MonthlySpendingCard'
import FinancialTrendChart from './FinancialTrendChart'
import FinancialInsights from './FinancialInsights'
import EmergencyFundWidget from './EmergencyFundWidget'
import SavingsStreakWidget from './SavingsStreakWidget'
import OutingReminder from '../../outings/components/OutingReminder'
import DashboardKPIs from './DashboardKPIs'
import BudgetVsRealChart from './BudgetVsRealChart'
import SurplusEvolutionChart from './SurplusEvolutionChart'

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

            <div className="lg:col-span-3">
                <DashboardKPIs financialHero={financialHero} isLoading={isLoading} />
            </div>

            <div className="lg:col-span-2">
                <EmergencyFundWidget />
            </div>

            <div className="lg:col-span-1">
                <SavingsStreakWidget />
            </div>

            <div className="lg:col-span-2 h-full">
                <FinancialTrendChart data={financialTrend} isLoading={isLoading} />
            </div>

            <div className="lg:col-span-1 h-full">
                <MonthlySpendingCard data={monthlySpending} isLoading={isLoading} />
            </div>

            <div className="lg:col-span-3">
                <BudgetVsRealChart />
            </div>

            <div className="lg:col-span-3">
                <SurplusEvolutionChart />
            </div>

            <div className="lg:col-span-3">
                <FinancialInsights unnecessaryInsight={unnecessaryInsight} highestSpendingInsight={highestSpendingInsight} budgetAtRiskInsight={budgetAtRiskInsight} />
            </div>

        </div>
    )
}

export default Dashboard
