import { useState } from 'react'
import { Plus, Pencil, Trash2, Link, Check, X, FileText, ChevronDown } from 'lucide-react'
import { useOutings } from '../hooks/useOutings'
import { useTransactions } from '../../transactions/hooks/useTransactions'
import { copFormatter } from '../../../utils/format'
import type { DraftItem, UpdateDraftItemPayload } from '../types/outings.types'
import type { Transaction } from '../../transactions/types/transactions.types'

const today = new Date().toISOString().split('T')[0]

const inputClass =
    'w-full px-3 py-2 border border-secondary-200 dark:border-secondary-600 rounded-xl bg-white dark:bg-secondary-700 text-sm text-secondary-900 dark:text-white placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500'

const labelClass = 'block text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-1'

// ── Link transaction modal ──────────────────────────────────────────────────

interface LinkModalProps {
    draft: DraftItem
    onMatch: (transactionId: string) => Promise<void>
    onClose: () => void
}

const LinkTransactionModal = ({ draft, onMatch, onClose }: LinkModalProps) => {
    const { transactions } = useTransactions('this_year')
    const [search, setSearch] = useState('')
    const [pending, setPending] = useState<string | null>(null)

    const expenses = transactions.filter(t => t.type === 'expense')

    const filtered = search.trim()
        ? expenses.filter(t =>
              (t.display_name ?? t.name).toLowerCase().includes(search.trim().toLowerCase())
          )
        : expenses

    const handle = async (tx: Transaction) => {
        if (pending) return
        setPending(tx.id)
        try {
            await onMatch(tx.id)
        } finally {
            setPending(null)
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/40">
            <div className="w-full max-w-lg bg-white dark:bg-secondary-800 rounded-2xl shadow-xl flex flex-col max-h-[80vh]">
                <div className="flex items-center justify-between p-5 border-b border-secondary-100 dark:border-secondary-700 shrink-0">
                    <div>
                        <h3 className="font-semibold text-secondary-900 dark:text-white text-base">Vincular borrador</h3>
                        <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">
                            {draft.name}{draft.value != null ? ` · ${copFormatter.format(draft.value)}` : ''}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-secondary-100 dark:hover:bg-secondary-700 text-secondary-500"
                    >
                        <X size={16} />
                    </button>
                </div>

                <div className="p-4 border-b border-secondary-100 dark:border-secondary-700 shrink-0">
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Buscar por nombre..."
                        autoFocus
                        className={inputClass}
                    />
                </div>

                <div className="overflow-y-auto flex-1 p-2">
                    {filtered.length === 0 ? (
                        <p className="text-sm text-secondary-400 text-center py-8">Sin transacciones</p>
                    ) : (
                        filtered.slice(0, 50).map(tx => (
                            <button
                                key={tx.id}
                                onClick={() => handle(tx)}
                                disabled={pending === tx.id}
                                className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-secondary-50 dark:hover:bg-secondary-700/60 transition-colors text-left disabled:opacity-50"
                            >
                                <div className="min-w-0">
                                    <p className="text-sm font-medium text-secondary-900 dark:text-white truncate">
                                        {tx.display_name ?? tx.name}
                                    </p>
                                    <p className="text-xs text-secondary-400">{tx.date}</p>
                                </div>
                                <span className="text-sm font-semibold text-secondary-700 dark:text-secondary-300 shrink-0">
                                    {copFormatter.format(tx.value)}
                                </span>
                            </button>
                        ))
                    )}
                </div>
            </div>
        </div>
    )
}

// ── Inline edit form ────────────────────────────────────────────────────────

interface EditFormProps {
    draft: DraftItem
    onSave: (data: UpdateDraftItemPayload) => Promise<void>
    onCancel: () => void
}

const EditForm = ({ draft, onSave, onCancel }: EditFormProps) => {
    const [name, setName] = useState(draft.name)
    const [value, setValue] = useState(draft.value != null ? String(draft.value) : '')
    const [date, setDate] = useState(draft.date)
    const [notes, setNotes] = useState(draft.notes ?? '')
    const [saving, setSaving] = useState(false)

    const handleSave = async () => {
        if (!name.trim()) return
        setSaving(true)
        try {
            await onSave({
                name: name.trim(),
                value: value ? parseFloat(value) : null,
                date,
                notes: notes.trim() || null,
            })
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="mt-3 pt-3 border-t border-secondary-100 dark:border-secondary-700 space-y-3">
            <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                    <label className={labelClass}>Nombre</label>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} className={inputClass} />
                </div>
                <div>
                    <label className={labelClass}>Valor</label>
                    <input type="number" value={value} onChange={e => setValue(e.target.value)} placeholder="0" className={inputClass} />
                </div>
                <div>
                    <label className={labelClass}>Fecha</label>
                    <input type="date" value={date} onChange={e => setDate(e.target.value)} className={inputClass} />
                </div>
                <div className="col-span-2">
                    <label className={labelClass}>Notas</label>
                    <input type="text" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Opcional" className={inputClass} />
                </div>
            </div>
            <div className="flex gap-2">
                <button
                    onClick={onCancel}
                    className="flex-1 py-2 border border-secondary-200 dark:border-secondary-600 text-secondary-700 dark:text-secondary-300 text-sm font-medium rounded-xl hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors"
                >
                    Cancelar
                </button>
                <button
                    onClick={handleSave}
                    disabled={!name.trim() || saving}
                    className="flex-1 py-2 bg-primary-500 text-white text-sm font-medium rounded-xl hover:bg-primary-600 disabled:opacity-40 transition-colors"
                >
                    {saving ? 'Guardando...' : 'Guardar'}
                </button>
            </div>
        </div>
    )
}

// ── Draft row ───────────────────────────────────────────────────────────────

interface DraftRowProps {
    draft: DraftItem
    isEditing: boolean
    onEdit: () => void
    onCancelEdit: () => void
    onSaveEdit: (data: UpdateDraftItemPayload) => Promise<void>
    onDelete: () => Promise<void>
    onLink: () => void
}

const DraftRow = ({ draft, isEditing, onEdit, onCancelEdit, onSaveEdit, onDelete, onLink }: DraftRowProps) => {
    const [deleting, setDeleting] = useState(false)

    const handleDelete = async () => {
        if (deleting) return
        setDeleting(true)
        try {
            await onDelete()
        } finally {
            setDeleting(false)
        }
    }

    const isMatched = draft.status === 'matched'

    return (
        <div className="p-4 bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700">
            <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium text-secondary-900 dark:text-white truncate">{draft.name}</span>
                        {isMatched ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full">
                                <Check size={10} />
                                Vinculado
                            </span>
                        ) : (
                            <span className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-2 py-0.5 rounded-full">
                                Pendiente
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-secondary-500 dark:text-secondary-400">{draft.date}</span>
                        {draft.value != null && (
                            <span className="text-xs font-semibold text-secondary-700 dark:text-secondary-300">
                                {copFormatter.format(draft.value)}
                            </span>
                        )}
                        {draft.notes && (
                            <span className="text-xs text-secondary-400 dark:text-secondary-500 truncate max-w-[140px]">{draft.notes}</span>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                    {!isMatched && (
                        <button
                            onClick={onLink}
                            title="Vincular transacción"
                            className="w-7 h-7 flex items-center justify-center rounded-lg text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-colors"
                        >
                            <Link size={14} />
                        </button>
                    )}
                    <button
                        onClick={isEditing ? onCancelEdit : onEdit}
                        title={isEditing ? 'Cancelar' : 'Editar'}
                        className="w-7 h-7 flex items-center justify-center rounded-lg text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
                    >
                        {isEditing ? <X size={14} /> : <Pencil size={14} />}
                    </button>
                    <button
                        onClick={handleDelete}
                        disabled={deleting}
                        title="Eliminar"
                        className="w-7 h-7 flex items-center justify-center rounded-lg text-secondary-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-40"
                    >
                        <Trash2 size={14} />
                    </button>
                </div>
            </div>

            {isEditing && (
                <EditForm draft={draft} onSave={onSaveEdit} onCancel={onCancelEdit} />
            )}
        </div>
    )
}

// ── New draft inline form ───────────────────────────────────────────────────

interface NewFormProps {
    onCreate: (data: { name: string; value: number | null; date: string; notes: string | null }) => Promise<void>
    onClose: () => void
}

const NewDraftForm = ({ onCreate, onClose }: NewFormProps) => {
    const [name, setName] = useState('')
    const [value, setValue] = useState('')
    const [date, setDate] = useState(today)
    const [notes, setNotes] = useState('')
    const [saving, setSaving] = useState(false)

    const handleCreate = async () => {
        if (!name.trim()) return
        setSaving(true)
        try {
            await onCreate({
                name: name.trim(),
                value: value ? parseFloat(value) : null,
                date,
                notes: notes.trim() || null,
            })
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="p-4 bg-primary-50 dark:bg-primary-900/20 rounded-2xl border border-primary-100 dark:border-primary-800/30 space-y-3">
            <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                    <label className={labelClass}>Nombre</label>
                    <input
                        type="text"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder="Almuerzo, taxi, mercado..."
                        autoFocus
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Valor (opcional)</label>
                    <input type="number" value={value} onChange={e => setValue(e.target.value)} placeholder="0" className={inputClass} />
                </div>
                <div>
                    <label className={labelClass}>Fecha</label>
                    <input type="date" value={date} onChange={e => setDate(e.target.value)} className={inputClass} />
                </div>
                <div className="col-span-2">
                    <label className={labelClass}>Notas (opcional)</label>
                    <input type="text" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Con quién, dónde..." className={inputClass} />
                </div>
            </div>
            <div className="flex gap-2">
                <button
                    onClick={onClose}
                    className="flex-1 py-2 border border-secondary-200 dark:border-secondary-600 text-secondary-700 dark:text-secondary-300 text-sm font-medium rounded-xl hover:bg-white dark:hover:bg-secondary-700 transition-colors"
                >
                    Cancelar
                </button>
                <button
                    onClick={handleCreate}
                    disabled={!name.trim() || saving}
                    className="flex-1 py-2 bg-primary-500 text-white text-sm font-medium rounded-xl hover:bg-primary-600 disabled:opacity-40 transition-colors"
                >
                    {saving ? 'Guardando...' : 'Crear borrador'}
                </button>
            </div>
        </div>
    )
}

// ── Main panel ──────────────────────────────────────────────────────────────

const DraftsPanel = () => {
    const { drafts, createDraft, deleteDraft, updateDraft, matchDraft } = useOutings()
    const [tab, setTab] = useState<'pending' | 'matched'>('pending')
    const [showNewForm, setShowNewForm] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [linkingId, setLinkingId] = useState<string | null>(null)

    const pending = drafts.filter(d => d.status === 'draft')
    const matched = drafts.filter(d => d.status !== 'draft')
    const displayed = tab === 'pending' ? pending : matched

    const linkingDraft = drafts.find(d => d.id === linkingId) ?? null

    const handleCreate = async (data: { name: string; value: number | null; date: string; notes: string | null }) => {
        await createDraft(data)
        setShowNewForm(false)
    }

    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <FileText size={20} className="text-secondary-600 dark:text-secondary-400" />
                    <h1 className="text-xl font-semibold text-secondary-900 dark:text-white">Borradores</h1>
                </div>
                <button
                    onClick={() => { setShowNewForm(v => !v); setEditingId(null) }}
                    className="flex items-center gap-1.5 px-3 py-2 bg-primary-500 text-white text-sm font-medium rounded-xl hover:bg-primary-600 transition-colors"
                >
                    {showNewForm ? <X size={15} /> : <Plus size={15} />}
                    {showNewForm ? 'Cancelar' : 'Nuevo'}
                </button>
            </div>

            {/* New form */}
            {showNewForm && (
                <NewDraftForm
                    onCreate={handleCreate}
                    onClose={() => setShowNewForm(false)}
                />
            )}

            {/* Tabs */}
            <div className="flex gap-1 p-1 bg-secondary-100 dark:bg-secondary-800/60 rounded-xl w-fit">
                <button
                    onClick={() => setTab('pending')}
                    className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                        tab === 'pending'
                            ? 'bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white shadow-sm'
                            : 'text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-300'
                    }`}
                >
                    Pendientes{pending.length > 0 ? ` (${pending.length})` : ''}
                </button>
                <button
                    onClick={() => setTab('matched')}
                    className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                        tab === 'matched'
                            ? 'bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white shadow-sm'
                            : 'text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-300'
                    }`}
                >
                    Vinculados{matched.length > 0 ? ` (${matched.length})` : ''}
                </button>
            </div>

            {/* List */}
            {displayed.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3 text-secondary-400">
                    <ChevronDown size={32} className="opacity-30" />
                    <p className="text-sm">
                        {tab === 'pending' ? 'Sin borradores pendientes' : 'Sin borradores vinculados'}
                    </p>
                    {tab === 'pending' && (
                        <button
                            onClick={() => setShowNewForm(true)}
                            className="text-sm text-primary-500 hover:underline"
                        >
                            Crear el primero
                        </button>
                    )}
                </div>
            ) : (
                <div className="space-y-2">
                    {displayed.map(draft => (
                        <DraftRow
                            key={draft.id}
                            draft={draft}
                            isEditing={editingId === draft.id}
                            onEdit={() => { setEditingId(draft.id); setShowNewForm(false) }}
                            onCancelEdit={() => setEditingId(null)}
                            onSaveEdit={async data => { await updateDraft(draft.id, data); setEditingId(null) }}
                            onDelete={async () => { await deleteDraft(draft.id) }}
                            onLink={() => setLinkingId(draft.id)}
                        />
                    ))}
                </div>
            )}

            {/* Link modal */}
            {linkingId && linkingDraft && (
                <LinkTransactionModal
                    draft={linkingDraft}
                    onMatch={async txId => { await matchDraft(linkingId, txId); setLinkingId(null) }}
                    onClose={() => setLinkingId(null)}
                />
            )}
        </div>
    )
}

export default DraftsPanel
