import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import { Check, Pencil, RotateCcw } from 'lucide-react'
import { fetchSnapshotsForEdit, updateSnapshotAmount } from '../api/expenses.api'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import type { BudgetSnapshotItem } from '../api/expenses.api'
import type { RootState } from '../../../store'

interface SnapshotEditorProps {
    monthYear: string
    onSaved: () => void
    budgetType?: 'scheduled' | 'variable'
}

interface EditState {
    [key: string]: string
}

const SnapshotEditor = ({ monthYear, onSaved, budgetType }: SnapshotEditorProps) => {
    const { formatCurrency } = useUserPreferences()
    const queryClient = useQueryClient()
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const [snapshots, setSnapshots] = useState<BudgetSnapshotItem[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [editing, setEditing] = useState<EditState>({})
    const [saving, setSaving] = useState<string | null>(null)

    const key = (s: BudgetSnapshotItem) => `${s.budget_type}-${s.budget_id}`

    useEffect(() => {
        setIsLoading(true)
        fetchSnapshotsForEdit(monthYear)
            .then(res => { if (res.success) setSnapshots(res.data) })
            .catch(() => {})
            .finally(() => setIsLoading(false))
    }, [monthYear])

    const startEdit = (s: BudgetSnapshotItem) => {
        setEditing(prev => ({ ...prev, [key(s)]: String(s.amount) }))
    }

    const cancelEdit = (s: BudgetSnapshotItem) => {
        setEditing(prev => { const next = { ...prev }; delete next[key(s)]; return next })
    }

    const saveEdit = async (s: BudgetSnapshotItem) => {
        const raw = editing[key(s)]
        const amount = parseFloat(raw.replace(/,/g, '.'))
        if (isNaN(amount) || amount < 0) return
        setSaving(key(s))
        try {
            await updateSnapshotAmount(monthYear, s.budget_id, s.budget_type, amount)
            setSnapshots(prev => prev.map(x =>
                key(x) === key(s) ? { ...x, amount, manually_edited: true } : x
            ))
            queryClient.invalidateQueries({ queryKey: ['spending-analysis', userId, `month:${monthYear}`] })
            cancelEdit(s)
            onSaved()
        } finally {
            setSaving(null)
        }
    }

    const visible = budgetType ? snapshots.filter(s => s.budget_type === budgetType) : snapshots

    if (isLoading) return (
        <div className="mt-3 space-y-2">
            {[1, 2, 3].map(i => (
                <div key={i} className="h-10 bg-secondary-100 dark:bg-secondary-700 rounded-lg animate-pulse" />
            ))}
        </div>
    )

    if (visible.length === 0) return (
        <p className="mt-3 text-xs text-secondary-400 dark:text-secondary-500 text-center py-4">
            No hay presupuestos registrados para este mes
        </p>
    )

    return (
        <div className="mt-3 space-y-1.5">
            {visible.map(s => {
                const k = key(s)
                const isEditing = k in editing
                const isSaving = saving === k

                return (
                    <div
                        key={k}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg border ${
                            s.manually_edited
                                ? 'border-amber-200 dark:border-amber-800 bg-amber-50/40 dark:bg-amber-900/10'
                                : 'border-secondary-100 dark:border-secondary-700 bg-secondary-50/50 dark:bg-secondary-800/50'
                        }`}
                    >
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200 truncate">{s.name}</p>
                            {s.category_name && (
                                <p className="text-xs text-secondary-400 dark:text-secondary-500">{s.category_name}</p>
                            )}
                        </div>

                        {s.manually_edited && !isEditing && (
                            <span className="text-xs font-medium text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30 px-1.5 py-0.5 rounded-full shrink-0">
                                Editado
                            </span>
                        )}

                        {isEditing ? (
                            <div className="flex items-center gap-1.5 shrink-0">
                                <input
                                    type="number"
                                    min={0}
                                    step={1000}
                                    value={editing[k]}
                                    onChange={e => setEditing(prev => ({ ...prev, [k]: e.target.value }))}
                                    className="w-28 text-sm text-right border border-secondary-300 dark:border-secondary-600 rounded-lg px-2 py-1 bg-white dark:bg-secondary-800 text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                                    autoFocus
                                />
                                <button
                                    onClick={() => saveEdit(s)}
                                    disabled={isSaving}
                                    className="p-1.5 rounded-lg bg-primary-500 hover:bg-primary-600 text-white transition-colors disabled:opacity-50"
                                >
                                    <Check size={13} />
                                </button>
                                <button
                                    onClick={() => cancelEdit(s)}
                                    className="p-1.5 rounded-lg bg-secondary-100 dark:bg-secondary-700 hover:bg-secondary-200 dark:hover:bg-secondary-600 text-secondary-500 transition-colors"
                                >
                                    <RotateCcw size={13} />
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 shrink-0">
                                <span className="text-sm font-semibold text-secondary-700 dark:text-secondary-300">
                                    {formatCurrency(s.amount)}
                                </span>
                                <button
                                    onClick={() => startEdit(s)}
                                    className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-200 transition-colors"
                                >
                                    <Pencil size={13} />
                                </button>
                            </div>
                        )}
                    </div>
                )
            })}
        </div>
    )
}

export default SnapshotEditor
