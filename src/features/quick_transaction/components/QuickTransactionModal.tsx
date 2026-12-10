import { useState } from 'react'
import { TrendingDown, TrendingUp } from 'lucide-react'

import Modal from '../../../components/shared/modal/Modal'
import ExpenseForm from './ExpenseForm'
import IncomeForm from './IncomeForm'

type TransactionType = 'expense' | 'income'

interface QuickTransactionModalProps {
    isOpen: boolean
    onClose: () => void
}

const QuickTransactionModal = ({ isOpen, onClose }: QuickTransactionModalProps) => {
    const [type, setType] = useState<TransactionType>('expense')

    const handleTypeChange = (next: TransactionType) => {
        if (next !== type) setType(next)
    }

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Registrar transacción">
            <div className="flex gap-1.5 mb-6 bg-secondary-100 dark:bg-secondary-900 p-1 rounded-xl">
                <button
                    onClick={() => handleTypeChange('expense')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
                        type === 'expense'
                            ? 'bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white shadow-sm'
                            : 'text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200'
                    }`}
                >
                    <TrendingDown size={14} />
                    Gasto
                </button>
                <button
                    onClick={() => handleTypeChange('income')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
                        type === 'income'
                            ? 'bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white shadow-sm'
                            : 'text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200'
                    }`}
                >
                    <TrendingUp size={14} />
                    Ingreso
                </button>
            </div>

            {type === 'expense'
                ? <ExpenseForm onSuccess={onClose} />
                : <IncomeForm onSuccess={onClose} />
            }
        </Modal>
    )
}

export default QuickTransactionModal
