import { useState } from 'react'
import { Zap } from 'lucide-react'
import Modal from '../../../components/shared/modal/Modal'
import { useOutings } from '../hooks/useOutings'

interface Props {
    isOpen: boolean
    onClose: () => void
}

const QuickDraftModal = ({ isOpen, onClose }: Props) => {
    const { createDraft, isCreatingDraft } = useOutings()
    const [name, setName] = useState('')
    const [value, setValue] = useState('')
    const [notes, setNotes] = useState('')

    const handleSubmit = async () => {
        if (!name.trim()) return
        await createDraft({
            name: name.trim(),
            value: value ? parseFloat(value) : null,
            notes: notes.trim() || null,
        })
        setName('')
        setValue('')
        setNotes('')
        onClose()
    }

    const handleClose = () => {
        setName('')
        setValue('')
        setNotes('')
        onClose()
    }

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="Gasto rápido">
            <div className="space-y-4">
                <div className="flex items-start gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-100 dark:border-amber-800/30">
                    <Zap size={15} className="text-amber-500 shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-700 dark:text-amber-400">
                        Se guarda como borrador. Cuando importes el extracto podrás vincularlo con la transacción real.
                    </p>
                </div>

                <div className="space-y-3">
                    <div>
                        <label className="block text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-1">¿Qué fue?</label>
                        <input
                            type="text"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="Almuerzo, taxi, mercado..."
                            autoFocus
                            className="w-full px-3 py-2.5 border border-secondary-200 dark:border-secondary-600 rounded-xl bg-white dark:bg-secondary-700 text-sm text-secondary-900 dark:text-white placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-1">Valor (opcional)</label>
                        <input
                            type="number"
                            value={value}
                            onChange={e => setValue(e.target.value)}
                            placeholder="0"
                            className="w-full px-3 py-2.5 border border-secondary-200 dark:border-secondary-600 rounded-xl bg-white dark:bg-secondary-700 text-sm text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-1">Notas (opcional)</label>
                        <input
                            type="text"
                            value={notes}
                            onChange={e => setNotes(e.target.value)}
                            placeholder="Con quién, dónde, para qué..."
                            className="w-full px-3 py-2.5 border border-secondary-200 dark:border-secondary-600 rounded-xl bg-white dark:bg-secondary-700 text-sm text-secondary-900 dark:text-white placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                    </div>
                </div>

                <div className="flex gap-3 pt-1">
                    <button
                        type="button"
                        onClick={handleClose}
                        className="flex-1 py-2.5 border border-secondary-200 dark:border-secondary-600 text-secondary-700 dark:text-secondary-300 font-medium rounded-xl hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors text-sm"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={!name.trim() || isCreatingDraft}
                        className="flex-1 py-2.5 bg-amber-500 text-white font-medium rounded-xl hover:bg-amber-600 disabled:opacity-40 transition-colors text-sm"
                    >
                        {isCreatingDraft ? 'Guardando...' : 'Guardar borrador'}
                    </button>
                </div>
            </div>
        </Modal>
    )
}

export default QuickDraftModal
