import { useState } from 'react'
import { Pencil, Trash2, Check, X, Plus, Loader2, AlertTriangle } from 'lucide-react'
import { useGoalCategories, type GoalCategoryDto } from '../../goals/hooks/useGoalCategories'

const inputClass = 'px-2.5 py-1.5 text-sm border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500'

const IdeaCategoriesManager = () => {
  const { categories, isLoading, handleCreate, handleUpdate, handleDelete } = useGoalCategories()

  const [editingId, setEditingId] = useState<number | null>(null)
  const [editLabel, setEditLabel] = useState('')
  const [editIcon, setEditIcon] = useState('')

  const [showNewForm, setShowNewForm] = useState(false)
  const [newLabel, setNewLabel] = useState('')
  const [newIcon, setNewIcon] = useState('')
  const [saving, setSaving] = useState(false)

  const [confirmDelete, setConfirmDelete] = useState<{ cat: GoalCategoryDto; count: number } | null>(null)

  const startEdit = (cat: GoalCategoryDto) => {
    setEditingId(cat.id)
    setEditLabel(cat.label)
    setEditIcon(cat.icon ?? '')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditLabel('')
    setEditIcon('')
  }

  const saveEdit = async (cat: GoalCategoryDto) => {
    if (!editLabel.trim()) return
    setSaving(true)
    await handleUpdate(cat, editLabel.trim(), editIcon.trim() || null)
    setSaving(false)
    cancelEdit()
  }

  const saveNew = async () => {
    if (!newLabel.trim()) return
    setSaving(true)
    await handleCreate(newLabel.trim(), newIcon.trim() || null)
    setSaving(false)
    setShowNewForm(false)
    setNewLabel('')
    setNewIcon('')
  }

  const tryDelete = async (cat: GoalCategoryDto) => {
    const res = await handleDelete(cat, false)
    if (!res.success && res.data?.count) {
      setConfirmDelete({ cat, count: res.data.count })
    }
  }

  const forceDelete = async () => {
    if (!confirmDelete) return
    await handleDelete(confirmDelete.cat, true)
    setConfirmDelete(null)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-6">
        <Loader2 size={18} className="animate-spin text-secondary-400" />
      </div>
    )
  }

  const baseCategories = categories.filter(c => c.is_base)
  const customCategories = categories.filter(c => !c.is_base)

  return (
    <div className="space-y-4">
      {confirmDelete && (
        <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
          <AlertTriangle size={16} className="text-amber-500 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm text-secondary-800 dark:text-secondary-200">
              La categoría <strong>"{confirmDelete.cat.label}"</strong> tiene {confirmDelete.count} idea{confirmDelete.count !== 1 ? 's' : ''} asociada{confirmDelete.count !== 1 ? 's' : ''}. ¿Eliminarla de todas formas y limpiar esas ideas?
            </p>
            <div className="flex gap-2 mt-2">
              <button
                onClick={forceDelete}
                className="px-3 py-1 text-xs font-medium bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                Eliminar y limpiar
              </button>
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-3 py-1 text-xs text-secondary-500 hover:text-secondary-700 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      <div>
        <p className="text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wide mb-2">Base</p>
        <div className="flex flex-wrap gap-2">
          {baseCategories.map(cat => (
            <div key={cat.id} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-300">
              {cat.icon && <span>{cat.icon}</span>}
              <span>{cat.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wide mb-2">Personalizadas</p>
        {customCategories.length === 0 && !showNewForm && (
          <p className="text-xs text-secondary-400 dark:text-secondary-500 mb-2">Sin categorías personalizadas.</p>
        )}
        <div className="space-y-1.5">
          {customCategories.map(cat => (
            <div key={cat.id} className="flex items-center gap-2">
              {editingId === cat.id ? (
                <>
                  <input
                    value={editIcon}
                    onChange={e => setEditIcon(e.target.value)}
                    className={`${inputClass} w-14 text-center`}
                    placeholder="🏷️"
                    maxLength={2}
                  />
                  <input
                    value={editLabel}
                    onChange={e => setEditLabel(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') saveEdit(cat); if (e.key === 'Escape') cancelEdit() }}
                    autoFocus
                    className={`${inputClass} flex-1`}
                    placeholder="Nombre de categoría"
                  />
                  <button onClick={() => saveEdit(cat)} disabled={saving || !editLabel.trim()} className="p-1.5 text-primary-500 hover:text-primary-700 disabled:opacity-40 transition-colors">
                    {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                  </button>
                  <button onClick={cancelEdit} className="p-1.5 text-secondary-400 hover:text-secondary-600 transition-colors">
                    <X size={14} />
                  </button>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-1.5 flex-1 px-3 py-1.5 rounded-lg bg-white dark:bg-secondary-700 border border-secondary-100 dark:border-secondary-600 text-sm text-secondary-800 dark:text-secondary-200">
                    {cat.icon && <span>{cat.icon}</span>}
                    <span>{cat.label}</span>
                  </div>
                  <button onClick={() => startEdit(cat)} className="p-1.5 text-secondary-400 hover:text-secondary-600 transition-colors">
                    <Pencil size={13} />
                  </button>
                  <button onClick={() => tryDelete(cat)} className="p-1.5 text-secondary-400 hover:text-red-500 transition-colors">
                    <Trash2 size={13} />
                  </button>
                </>
              )}
            </div>
          ))}

          {showNewForm ? (
            <div className="flex items-center gap-2 mt-1">
              <input
                value={newIcon}
                onChange={e => setNewIcon(e.target.value)}
                className={`${inputClass} w-14 text-center`}
                placeholder="🏷️"
                maxLength={2}
              />
              <input
                value={newLabel}
                onChange={e => setNewLabel(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') saveNew(); if (e.key === 'Escape') { setShowNewForm(false); setNewLabel(''); setNewIcon('') } }}
                autoFocus
                className={`${inputClass} flex-1`}
                placeholder="Nombre de categoría"
              />
              <button onClick={saveNew} disabled={saving || !newLabel.trim()} className="p-1.5 text-primary-500 hover:text-primary-700 disabled:opacity-40 transition-colors">
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
              </button>
              <button onClick={() => { setShowNewForm(false); setNewLabel(''); setNewIcon('') }} className="p-1.5 text-secondary-400 hover:text-secondary-600 transition-colors">
                <X size={14} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowNewForm(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors"
            >
              <Plus size={13} />
              Nueva categoría
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default IdeaCategoriesManager
