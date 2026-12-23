import { useState } from 'react'
import { Trash2, Loader2, ArrowRight, Pencil, Check, X } from 'lucide-react'
import { useCategorizationRules } from '../hooks/useCategorizationRules'

const CategorizationRulesManager = () => {
    const { rules, isLoading, allBudgets, updateRule, isUpdating, deleteRule, isDeleting } = useCategorizationRules()
    const [confirmId, setConfirmId] = useState<number | null>(null)
    const [editingId, setEditingId] = useState<number | null>(null)
    const [editBudgetId, setEditBudgetId] = useState<number | null>(null)

    const handleStartEdit = (id: number, currentBudgetId: number) => {
        setConfirmId(null)
        setEditingId(id)
        setEditBudgetId(currentBudgetId)
    }

    const handleSaveEdit = async (id: number) => {
        if (editBudgetId === null) return
        await updateRule(id, editBudgetId)
        setEditingId(null)
        setEditBudgetId(null)
    }

    const handleCancelEdit = () => {
        setEditingId(null)
        setEditBudgetId(null)
    }

    const handleDelete = async (id: number) => {
        await deleteRule(id)
        setConfirmId(null)
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-8">
                <Loader2 size={20} className="animate-spin text-secondary-400" />
            </div>
        )
    }

    if (rules.length === 0) {
        return (
            <p className="text-sm text-secondary-500 dark:text-secondary-400 py-2">
                No hay reglas configuradas. Se crean automáticamente al importar.
            </p>
        )
    }

    return (
        <ul className="divide-y divide-secondary-100 dark:divide-secondary-700">
            {rules.map(rule => (
                <li key={rule.id} className="flex items-center justify-between py-3 gap-4">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span className="text-sm font-mono bg-secondary-100 dark:bg-secondary-700 text-secondary-800 dark:text-secondary-200 px-2 py-0.5 rounded truncate max-w-[160px] shrink-0">
                            {rule.keyword}
                        </span>
                        <ArrowRight size={14} className="text-secondary-400 shrink-0" />
                        {editingId === rule.id ? (
                            <select
                                value={editBudgetId ?? rule.budget_id}
                                onChange={e => setEditBudgetId(Number(e.target.value))}
                                className="flex-1 min-w-0 text-sm border border-secondary-300 dark:border-secondary-600 bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary-500"
                            >
                                {allBudgets.map(b => (
                                    <option key={`${b.type}-${b.id}`} value={b.id}>{b.name}</option>
                                ))}
                            </select>
                        ) : (
                            <span className="text-sm text-secondary-700 dark:text-secondary-300 truncate">
                                {rule.budget_name ?? `Presupuesto #${rule.budget_id}`}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                        {editingId === rule.id ? (
                            <>
                                <button
                                    onClick={() => handleSaveEdit(rule.id)}
                                    disabled={isUpdating}
                                    className="p-1.5 text-primary-600 hover:text-primary-700 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors disabled:opacity-50"
                                    title="Guardar"
                                >
                                    {isUpdating ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                                </button>
                                <button
                                    onClick={handleCancelEdit}
                                    className="p-1.5 text-secondary-400 hover:text-secondary-600 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded-lg transition-colors"
                                    title="Cancelar"
                                >
                                    <X size={14} />
                                </button>
                            </>
                        ) : confirmId === rule.id ? (
                            <>
                                <button
                                    onClick={() => handleDelete(rule.id)}
                                    disabled={isDeleting}
                                    className="px-2.5 py-1 text-xs font-medium text-white bg-error rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
                                >
                                    {isDeleting ? <Loader2 size={12} className="animate-spin" /> : 'Eliminar'}
                                </button>
                                <button
                                    onClick={() => setConfirmId(null)}
                                    className="px-2.5 py-1 text-xs font-medium text-secondary-600 dark:text-secondary-300 bg-secondary-100 dark:bg-secondary-700 rounded-lg hover:bg-secondary-200 dark:hover:bg-secondary-600 transition-colors"
                                >
                                    Cancelar
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    onClick={() => handleStartEdit(rule.id, rule.budget_id)}
                                    className="p-1.5 text-secondary-400 hover:text-primary-500 dark:hover:text-primary-400 transition-colors rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20"
                                    title="Editar regla"
                                >
                                    <Pencil size={14} />
                                </button>
                                <button
                                    onClick={() => setConfirmId(rule.id)}
                                    className="p-1.5 text-secondary-400 hover:text-error transition-colors rounded-lg hover:bg-error/10"
                                    title="Eliminar regla"
                                >
                                    <Trash2 size={15} />
                                </button>
                            </>
                        )}
                    </div>
                </li>
            ))}
        </ul>
    )
}

export default CategorizationRulesManager
