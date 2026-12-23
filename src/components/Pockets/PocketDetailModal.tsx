import { useEffect, useState } from 'react'
import { X, Pencil, Check, Settings2, ArrowRight, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import { type Pocket, POCKET_COLOR_CONFIG } from '../../data/pockets'
import PocketAssignModal from './PocketAssignModal'
import { fetchPocketContribution } from '../../features/expenses/api/expenses.api'

const fmt = (n: number) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n)

interface Props {
    pocket: Pocket
    userId: string
    onClose: () => void
    onDelete: (id: string) => void
    onRename: (id: string, name: string) => void
    onRefetchPockets: () => void
}

const PocketDetailModal = ({ pocket, userId, onClose, onDelete, onRename, onRefetchPockets }: Props) => {
    const [nameInput, setNameInput] = useState(pocket.name)
    const [isEditingName, setIsEditingName] = useState(false)
    const [confirmDelete, setConfirmDelete] = useState(false)
    const [showAssign, setShowAssign] = useState(false)
    const [monthContribution, setMonthContribution] = useState<number | null>(null)
    const navigate = useNavigate()
    const { t } = useTranslation()

    const currentMonth = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`

    useEffect(() => {
        fetchPocketContribution(pocket.id, currentMonth)
            .then(res => setMonthContribution(res.data?.total ?? null))
            .catch(() => setMonthContribution(null))
    }, [pocket.id, currentMonth])

    const colors = POCKET_COLOR_CONFIG[pocket.color]
    const total = pocket.expenses.reduce((s, e) => s + e.amount, 0)
    const count = pocket.expenses.length

    const handleConfirmRename = () => {
        if (nameInput.trim() && nameInput.trim() !== pocket.name) {
            onRename(pocket.id, nameInput.trim())
        }
        setIsEditingName(false)
    }

    const handleDelete = () => {
        onDelete(pocket.id)
        onClose()
    }

    if (showAssign) {
        return (
            <PocketAssignModal
                pocket={pocket}
                userId={userId}
                onClose={() => setShowAssign(false)}
                onAssigned={() => {
                    onRefetchPockets()
                    setShowAssign(false)
                }}
            />
        )
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
            <div
                className={`w-full max-w-md bg-white dark:bg-secondary-800 rounded-2xl shadow-xl overflow-hidden border-t-4 ${colors.border}`}
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className={`${colors.headerBg} px-6 py-4 flex items-center justify-between gap-3`}>
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        {isEditingName ? (
                            <div className="flex items-center gap-2 flex-1">
                                <input
                                    autoFocus
                                    value={nameInput}
                                    onChange={e => setNameInput(e.target.value)}
                                    onKeyDown={e => {
                                        if (e.key === 'Enter') handleConfirmRename()
                                        if (e.key === 'Escape') { setNameInput(pocket.name); setIsEditingName(false) }
                                    }}
                                    className="flex-1 text-sm font-semibold bg-white dark:bg-secondary-700 border border-secondary-200 dark:border-secondary-600 rounded-lg px-3 py-1.5 text-secondary-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-300"
                                />
                                <button onClick={handleConfirmRename} className="p-1.5 rounded-lg text-primary-600 hover:bg-primary-100 transition-colors">
                                    <Check size={15} />
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                                <h2 className="text-base font-semibold text-secondary-900 dark:text-white truncate">{pocket.name}</h2>
                                <button
                                    onClick={() => { setNameInput(pocket.name); setIsEditingName(true) }}
                                    className="p-1 rounded text-secondary-400 hover:text-secondary-700 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors shrink-0"
                                >
                                    <Pencil size={12} />
                                </button>
                            </div>
                        )}
                    </div>
                    <button onClick={onClose} className="p-1.5 rounded-lg text-secondary-400 hover:text-secondary-700 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors shrink-0">
                        <X size={16} />
                    </button>
                </div>

                {/* Summary */}
                <div className="px-6 py-5 border-b border-secondary-100 dark:border-secondary-700">
                    <p className={`text-3xl font-bold ${colors.text}`}>{fmt(total)}</p>
                    <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1">
                        {count} ítem{count !== 1 ? 's' : ''} asignado{count !== 1 ? 's' : ''}
                    </p>
                    {monthContribution != null && monthContribution > 0 && (
                        <p className="text-xs text-primary-600 dark:text-primary-400 mt-1.5">
                            Aporte este mes: {fmt(monthContribution)}
                        </p>
                    )}
                </div>

                {/* Actions */}
                <div className="px-6 py-4 space-y-2">
                    <button
                        onClick={() => setShowAssign(true)}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-secondary-200 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors text-sm font-medium text-secondary-700 dark:text-secondary-200"
                    >
                        <Settings2 size={15} className="text-secondary-400" />
                        {t('pockets.manage')}
                    </button>
                    <button
                        onClick={() => { navigate('/transactions'); onClose() }}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-secondary-200 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors text-sm font-medium text-secondary-700 dark:text-secondary-200"
                    >
                        <ArrowRight size={15} className="text-secondary-400" />
                        {t('pockets.viewTransactions') ?? 'Ver transacciones'}
                    </button>
                </div>

                {/* Delete */}
                <div className="px-6 pb-5">
                    {confirmDelete ? (
                        <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
                            <p className="text-xs text-red-700 dark:text-red-400 mb-3">
                                ¿Eliminar bolsillo? Los ítems asignados quedarán sin bolsillo.
                            </p>
                            <div className="flex gap-2">
                                <button
                                    onClick={handleDelete}
                                    className="flex-1 py-1.5 text-xs font-medium bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                                >
                                    Eliminar
                                </button>
                                <button
                                    onClick={() => setConfirmDelete(false)}
                                    className="flex-1 py-1.5 text-xs font-medium bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-300 rounded-lg hover:bg-secondary-200 dark:hover:bg-secondary-600 transition-colors"
                                >
                                    Cancelar
                                </button>
                            </div>
                        </div>
                    ) : (
                        <button
                            onClick={() => setConfirmDelete(true)}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-sm font-medium text-red-600 dark:text-red-400"
                        >
                            <Trash2 size={15} />
                            Eliminar bolsillo
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}

export default PocketDetailModal
