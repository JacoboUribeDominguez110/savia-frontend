import { useState } from 'react'
import { Calendar, FileText } from 'lucide-react'
import Modal from '../../../components/shared/modal/Modal'
import { useOutings } from '../hooks/useOutings'

interface Props {
    onClose: () => void
    onCreated?: () => void
}

const today = () => new Date().toISOString().slice(0, 10)

const CreateOutingModal = ({ onClose, onCreated }: Props) => {
    const { createOuting, isCreating } = useOutings()
    const [name, setName] = useState('')
    const [date, setDate] = useState(today())
    const [notes, setNotes] = useState('')
    const [error, setError] = useState<string | null>(null)

    const handleSubmit = async () => {
        if (!name.trim()) { setError('El nombre es obligatorio'); return }
        setError(null)
        try {
            await createOuting({ name: name.trim(), date, notes: notes.trim() || null })
            onCreated?.()
            onClose()
        } catch {
            setError('Error al crear la salida. Intenta de nuevo.')
        }
    }

    return (
        <Modal isOpen title="Nueva salida" onClose={onClose}>
            <div className="space-y-4">
                <p className="text-sm text-secondary-500 dark:text-secondary-400">
                    Planifica una salida para registrar gastos en tiempo real y compararlos con tu presupuesto.
                </p>

                <div>
                    <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1.5">
                        ¿A dónde vas?
                    </label>
                    <input
                        type="text"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder="Ej: Centro comercial, Rumbita, Mercado..."
                        autoFocus
                        className="w-full px-3 py-2.5 border border-secondary-200 dark:border-secondary-600 rounded-xl bg-white dark:bg-secondary-800 text-secondary-900 dark:text-white placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1.5">
                        <Calendar size={13} className="inline mr-1 mb-0.5" />
                        Fecha
                    </label>
                    <input
                        type="date"
                        value={date}
                        onChange={e => setDate(e.target.value)}
                        className="w-full px-3 py-2.5 border border-secondary-200 dark:border-secondary-600 rounded-xl bg-white dark:bg-secondary-800 text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1.5">
                        <FileText size={13} className="inline mr-1 mb-0.5" />
                        Notas <span className="text-secondary-400 font-normal">(opcional)</span>
                    </label>
                    <textarea
                        value={notes}
                        onChange={e => setNotes(e.target.value)}
                        placeholder="Contexto adicional..."
                        rows={2}
                        className="w-full px-3 py-2.5 border border-secondary-200 dark:border-secondary-600 rounded-xl bg-white dark:bg-secondary-800 text-secondary-900 dark:text-white placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm resize-none"
                    />
                </div>

                {error && (
                    <p className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">{error}</p>
                )}

                <div className="flex gap-3 pt-1">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 py-2.5 border border-secondary-200 dark:border-secondary-600 text-secondary-700 dark:text-secondary-300 font-medium rounded-xl hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors text-sm"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={isCreating || !name.trim()}
                        className="flex-1 py-2.5 bg-primary-500 text-white font-medium rounded-xl hover:bg-primary-600 active:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm"
                    >
                        {isCreating ? 'Creando...' : 'Crear salida'}
                    </button>
                </div>
            </div>
        </Modal>
    )
}

export default CreateOutingModal
