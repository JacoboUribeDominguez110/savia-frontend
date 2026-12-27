import PaymentSchedule from '../../dashboard/components/PaymentSchedule/PaymentSchedule'
import PocketsSummary from '../../dashboard/components/PocketsSummary'

const Reminders = () => {
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-xl font-bold text-secondary-900 dark:text-white mb-6">Recordatorios</h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-3">
                    <PaymentSchedule />
                </div>
                <div className="lg:col-span-3">
                    <PocketsSummary />
                </div>
            </div>
        </div>
    )
}

export default Reminders
