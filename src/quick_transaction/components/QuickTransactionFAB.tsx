import { useState } from 'react'
import { Plus } from 'lucide-react'

import QuickTransactionModal from './QuickTransactionModal'

const QuickTransactionFAB = () => {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                aria-label="Registrar transacción"
                className="fixed bottom-6 right-6 z-40 w-14 h-14 bg-primary-500 hover:bg-primary-600 active:bg-primary-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all flex items-center justify-center"
            >
                <Plus size={24} strokeWidth={2.5} />
            </button>

            <QuickTransactionModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
        </>
    )
}

export default QuickTransactionFAB
