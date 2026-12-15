import { useState } from 'react'
import { MapPin } from 'lucide-react'
import Modal from '../../../components/shared/modal/Modal'
import { useEvents } from '../hooks/useEvents'
import type { Transaction } from '../../transactions/types/transactions.types'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'

interface Props {
    transactions: Transaction[]
    onClose: () => void
    onCreated: () => void
}

const CreateEventModal = ({ transactions, onClose, onCreated }: Props) => {
    const { createEvent, isCreating } = useEvents()
    const { formatCurrency } = useUserPreferences()
    const [name, setName] = useState('')
    const [date, setDate] = useState(() => {
        const dates = transactions.map(t => t.date.slice(0, 10)).filter(Boolean)
        return dates.length > 0 ? [...dates].sort()[0] : new Date().toISOString().split('T')[0]
    })
    const [errorMsg, setErrorMsg] = useState<string | null>(null)

    const total = transactions.reduce((sum, t) => sum + (t.type === 'expense' ? t.value : 0), 0)
    const netTotal = transactions.reduce((sum, t) => sum + (t.type === 'expense' ? Math.max(0, t.value - t.total_reimbursed) : 0), 0)
    const hasReimbursements = transactions.some(t => t.total_reimbursed > 0)

    const handleSubmit = async () => {
        if (!name.trim()) return
        setErrorMsg(null)
        try {
            await createEvent({
                name: name.trim(),
                date,
                transaction_ids: transactions.map(t => t.id),
            })
            onCreated()
            onClose()
        } catch (err) {
            setErrorMsg(err instanceof Error ? err.message : 'Error desconocido al crear la salida')
        }
    }

    return (
        <Modal isOpen title="Nueva salida" onClose={onClose}>
            <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-primary-50 dark:bg-primary-900/20 rounded-xl border border-primary-100 dark:border-primary-700/40">
                    <div className="p-2 rounded-lg bg-primary-100 dark:bg-primary-900/40 shrink-0">
                        <MapPin size={15} className="text-primary-600 dark:text-primary-400" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200">
                            {transactions.length} transacción{transactions.length !== 1 ? 'es' : ''} seleccionada{transactions.length !== 1 ? 's' : ''}
                        </p>
                        <p className="text-xs text-secondary-500 dark:text-secondary-400">
                            Total gastos: {formatCurrency(total)}
                            {hasReimbursements && ` · Neto: ${formatCurrency(netTotal)}`}
                        </p>
                    </div>
                </div>

                <div className="space-y-3">
                    <div>
                        <label className="text-xs font-medium text-secondary-600 dark:text-secondary-400 block mb-1.5">
                            Nombre de la salida
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="Ej: Cena cumpleaños, Viaje a Medellín..."
                            autoFocus
                            className="w-full px-3 py-2.5 border border-secondary-200 dark:border-secondary-600 rounded-xl bg-white dark:bg-secondary-700 text-sm text-secondary-900 dark:text-white placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                    </div>

                    <div>
                        <label className="text-xs font-medium text-secondary-600 dark:text-secondary-400 block mb-1.5">
                            Fecha del evento
                        </label>
                        <input
                            type="date"
                            value={date}
                            onChange={e => setDate(e.target.value)}
                            className="w-full px-3 py-2.5 border border-secondary-200 dark:border-secondary-600 rounded-xl bg-white dark:bg-secondary-700 text-sm text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                    </div>
                </div>

                {errorMsg && (
                    <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/40 rounded-xl px-3 py-2">
                        {errorMsg}
                    </p>
                )}

                <div className="flex gap-3 pt-1">
                    <button
                        onClick={onClose}
                        className="flex-1 py-2.5 border border-secondary-200 dark:border-secondary-600 text-secondary-700 dark:text-secondary-300 font-medium rounded-xl hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors text-sm"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={isCreating || !name.trim()}
                        className="flex-1 py-2.5 bg-primary-500 text-white font-medium rounded-xl hover:bg-primary-600 disabled:opacity-50 transition-colors text-sm"
                    >
                        {isCreating ? 'Guardando...' : 'Crear salida'}
                    </button>
                </div>
            </div>
        </Modal>
    )
}

export default CreateEventModal
