import { useState } from 'react'
import { GripVertical, Pencil, Trash2, Plus, Check, X, Loader2 } from 'lucide-react'
import {
    DndContext,
    closestCenter,
    PointerSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
} from '@dnd-kit/core'
import {
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
    arrayMove,
} from '@dnd-kit/sortable'
import { KeyboardSensor } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { useCategories } from '../hooks/useCategories'
import type { ManagedCategory } from '../api/categories.api'

const COLOR_OPTIONS = [
    { token: 'primary-500', bg: 'bg-primary-500', ring: 'ring-primary-500' },
    { token: 'accent-500',  bg: 'bg-accent-500',  ring: 'ring-accent-500' },
    { token: 'warning',     bg: 'bg-warning',     ring: 'ring-warning' },
    { token: 'info',        bg: 'bg-info',        ring: 'ring-info' },
    { token: 'error',       bg: 'bg-error',       ring: 'ring-error' },
    { token: 'success-600', bg: 'bg-success-600', ring: 'ring-success-600' },
]

const colorBg = (token: string | null) =>
    COLOR_OPTIONS.find(c => c.token === token)?.bg ?? 'bg-secondary-400'

interface ColorPickerProps {
    value: string
    onChange: (token: string) => void
}

const ColorPicker = ({ value, onChange }: ColorPickerProps) => (
    <div className="flex gap-1.5">
        {COLOR_OPTIONS.map(c => (
            <button
                key={c.token}
                type="button"
                onClick={() => onChange(c.token)}
                className={`w-5 h-5 rounded-full ${c.bg} ring-offset-1 dark:ring-offset-secondary-800 transition-all ${value === c.token ? `ring-2 ${c.ring}` : 'hover:scale-110'}`}
            />
        ))}
    </div>
)

interface SortableItemProps {
    category: ManagedCategory
    onUpdateName: (id: number, name: string) => Promise<unknown>
    onUpdateColor: (id: number, color: string) => Promise<unknown>
    onDeactivate: (id: number) => Promise<unknown>
}

const SortableItem = ({ category, onUpdateName, onUpdateColor, onDeactivate }: SortableItemProps) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: category.id })
    const [editingName, setEditingName] = useState(false)
    const [nameValue, setNameValue] = useState(category.name)
    const [showColorPicker, setShowColorPicker] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [deleteError, setDeleteError] = useState<string | null>(null)

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    }

    const handleNameSave = async () => {
        const trimmed = nameValue.trim()
        if (!trimmed || trimmed === category.name) { setEditingName(false); return }
        setIsSaving(true)
        try {
            await onUpdateName(category.id, trimmed)
        } finally {
            setIsSaving(false)
            setEditingName(false)
        }
    }

    const handleColorChange = async (token: string) => {
        setShowColorPicker(false)
        if (token === category.color) return
        await onUpdateColor(category.id, token)
    }

    const handleDeactivate = async () => {
        setDeleteError(null)
        try {
            await onDeactivate(category.id)
        } catch (err) {
            const msg = err instanceof Error ? err.message : String(err)
            if (msg.includes('409') || msg.toLowerCase().includes('active budget')) {
                setDeleteError('Tiene presupuestos activos')
            } else {
                setDeleteError('Error al eliminar')
            }
        }
    }

    return (
        <div
            ref={setNodeRef}
            style={style}
            className="flex items-center gap-2 p-2.5 bg-white dark:bg-secondary-700 rounded-xl border border-secondary-100 dark:border-secondary-600 group"
        >
            <button
                {...attributes}
                {...listeners}
                className="text-secondary-300 dark:text-secondary-500 hover:text-secondary-500 dark:hover:text-secondary-300 cursor-grab active:cursor-grabbing shrink-0"
            >
                <GripVertical size={16} />
            </button>

            <button
                type="button"
                onClick={() => setShowColorPicker(v => !v)}
                className="shrink-0 relative"
            >
                <div className={`w-4 h-4 rounded-full ${colorBg(category.color)} ring-1 ring-black/10`} />
                {showColorPicker && (
                    <div className="absolute left-0 top-6 z-10 p-2 bg-white dark:bg-secondary-800 rounded-xl shadow-lg border border-secondary-100 dark:border-secondary-600">
                        <ColorPicker value={category.color ?? ''} onChange={handleColorChange} />
                    </div>
                )}
            </button>

            <div className="flex-1 min-w-0">
                {editingName ? (
                    <input
                        autoFocus
                        value={nameValue}
                        onChange={e => setNameValue(e.target.value)}
                        onBlur={handleNameSave}
                        onKeyDown={e => { if (e.key === 'Enter') handleNameSave(); if (e.key === 'Escape') { setNameValue(category.name); setEditingName(false) } }}
                        className="w-full px-1.5 py-0.5 text-sm border border-primary-400 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                    />
                ) : (
                    <button
                        type="button"
                        onClick={() => { setNameValue(category.name); setEditingName(true) }}
                        className="flex items-center gap-1 group/name text-left w-full"
                    >
                        <span className="text-sm text-secondary-800 dark:text-secondary-200 truncate">{category.name}</span>
                        <Pencil size={11} className="shrink-0 text-secondary-300 dark:text-secondary-600 opacity-0 group-hover/name:opacity-100 transition-opacity" />
                    </button>
                )}
                {deleteError && <p className="text-xs text-error mt-0.5">{deleteError}</p>}
            </div>

            {isSaving ? (
                <Loader2 size={14} className="animate-spin text-secondary-400 shrink-0" />
            ) : (
                <button
                    type="button"
                    onClick={handleDeactivate}
                    className="p-1 text-secondary-300 dark:text-secondary-500 hover:text-error transition-colors opacity-0 group-hover:opacity-100 shrink-0"
                >
                    <Trash2 size={14} />
                </button>
            )}
        </div>
    )
}

const CategoryManager = () => {
    const { managedCategories, isManagedLoading, createCategory, updateCategory, deactivateCategory, reorderCategories } = useCategories()
    const [localCategories, setLocalCategories] = useState<ManagedCategory[] | null>(null)
    const displayed = localCategories ?? managedCategories

    const [showAdd, setShowAdd] = useState(false)
    const [addName, setAddName] = useState('')
    const [addColor, setAddColor] = useState('primary-500')
    const [isCreating, setIsCreating] = useState(false)

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    )

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event
        if (!over || active.id === over.id) return
        const oldIndex = displayed.findIndex(c => c.id === active.id)
        const newIndex = displayed.findIndex(c => c.id === over.id)
        const reordered = arrayMove(displayed, oldIndex, newIndex)
        setLocalCategories(reordered)
        await reorderCategories(reordered.map((c, i) => ({ id: c.id, order: i + 1 })))
        setLocalCategories(null)
    }

    const handleCreate = async () => {
        if (!addName.trim()) return
        setIsCreating(true)
        try {
            await createCategory(addName.trim(), addColor)
            setAddName('')
            setAddColor('primary-500')
            setShowAdd(false)
        } finally {
            setIsCreating(false)
        }
    }

    return (
        <div className="space-y-3">
            {isManagedLoading ? (
                <div className="flex justify-center py-6">
                    <Loader2 size={20} className="animate-spin text-secondary-400" />
                </div>
            ) : (
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <SortableContext items={displayed.map(c => c.id)} strategy={verticalListSortingStrategy}>
                        <div className="space-y-1.5">
                            {displayed.map(cat => (
                                <SortableItem
                                    key={cat.id}
                                    category={cat}
                                    onUpdateName={(id, name) => updateCategory(id, { name })}
                                    onUpdateColor={(id, color) => updateCategory(id, { color })}
                                    onDeactivate={deactivateCategory}
                                />
                            ))}
                        </div>
                    </SortableContext>
                </DndContext>
            )}

            {showAdd ? (
                <div className="p-3 bg-secondary-50 dark:bg-secondary-700/50 rounded-xl border border-secondary-200 dark:border-secondary-600 space-y-2">
                    <input
                        autoFocus
                        value={addName}
                        onChange={e => setAddName(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') handleCreate(); if (e.key === 'Escape') setShowAdd(false) }}
                        placeholder="Nombre de la categoría"
                        className="w-full px-3 py-2 text-sm border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-400"
                    />
                    <div className="flex items-center justify-between">
                        <ColorPicker value={addColor} onChange={setAddColor} />
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setShowAdd(false)}
                                className="p-1.5 text-secondary-400 hover:text-secondary-600 transition-colors"
                            >
                                <X size={15} />
                            </button>
                            <button
                                type="button"
                                onClick={handleCreate}
                                disabled={isCreating || !addName.trim()}
                                className="flex items-center gap-1 px-3 py-1.5 bg-primary-600 text-white text-xs font-medium rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
                            >
                                {isCreating ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
                                Crear
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={() => setShowAdd(true)}
                    className="flex items-center gap-2 w-full px-3 py-2 text-sm text-secondary-500 dark:text-secondary-400 hover:text-primary-600 dark:hover:text-primary-400 border border-dashed border-secondary-200 dark:border-secondary-600 hover:border-primary-400 rounded-xl transition-colors"
                >
                    <Plus size={15} />
                    Nueva categoría
                </button>
            )}
        </div>
    )
}

export default CategoryManager
