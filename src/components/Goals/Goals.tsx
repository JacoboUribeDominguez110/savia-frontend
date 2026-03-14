import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  useDroppable,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core'
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, Plus, Edit2, Trash2, Target, Clock, Compass } from 'lucide-react'

import Modal from '../shared/modal/Modal'

// ─── Types ────────────────────────────────────────────────────────────────────

type Term = 'short' | 'medium' | 'long'

interface Goal {
  id: string
  title: string
  description?: string
  amount?: number
}

type Columns = Record<Term, Goal[]>

// ─── Config ───────────────────────────────────────────────────────────────────

const TERMS: Term[] = ['short', 'medium', 'long']

const TERM_CONFIG: Record<Term, {
  label: string
  sublabel: string
  headerBg: string
  border: string
  text: string
  iconBg: string
  iconText: string
  badge: string
  selectedClass: string
  addHover: string
}> = {
  short: {
    label: 'Corto plazo',
    sublabel: 'Menos de 6 meses',
    headerBg: 'bg-primary-50',
    border: 'border-primary-200',
    text: 'text-primary-600',
    iconBg: 'bg-primary-100',
    iconText: 'text-primary-600',
    badge: 'bg-primary-100 text-primary-700',
    selectedClass: 'bg-primary-100 text-primary-700 border-primary-300',
    addHover: 'hover:border-primary-400 hover:text-primary-600 hover:bg-primary-50',
  },
  medium: {
    label: 'Mediano plazo',
    sublabel: 'Entre 6 meses y 2 años',
    headerBg: 'bg-accent-50',
    border: 'border-accent-200',
    text: 'text-accent-600',
    iconBg: 'bg-accent-100',
    iconText: 'text-accent-600',
    badge: 'bg-accent-100 text-accent-700',
    selectedClass: 'bg-accent-100 text-accent-700 border-accent-300',
    addHover: 'hover:border-accent-400 hover:text-accent-600 hover:bg-accent-50',
  },
  long: {
    label: 'Largo plazo',
    sublabel: 'Más de 2 años',
    headerBg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-600',
    iconBg: 'bg-blue-100',
    iconText: 'text-blue-600',
    badge: 'bg-blue-100 text-blue-700',
    selectedClass: 'bg-blue-100 text-blue-700 border-blue-300',
    addHover: 'hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50',
  },
}

const TERM_ICONS: Record<Term, typeof Target> = {
  short: Target,
  medium: Clock,
  long: Compass,
}

// ─── Mock data ────────────────────────────────────────────────────────────────

let nextId = 10

const INITIAL_COLUMNS: Columns = {
  short: [
    { id: '1', title: 'Fondo de emergencia', description: 'Ahorrar 3 meses de gastos fijos', amount: 3000000 },
    { id: '2', title: 'Laptop nueva', description: 'Reemplazar el equipo actual', amount: 4500000 },
    { id: '3', title: 'Curso de inglés', amount: 800000 },
  ],
  medium: [
    { id: '4', title: 'Viaje a Europa', description: 'Mochilero por España e Italia', amount: 15000000 },
    { id: '5', title: 'Certificaciones AWS', description: 'Cloud Practitioner y Solutions Architect', amount: 2500000 },
  ],
  long: [
    { id: '6', title: 'Apartamento propio', description: 'Prima para apartamento en Medellín', amount: 80000000 },
    { id: '7', title: 'Fondo de retiro', description: 'Pensión complementaria voluntaria', amount: 200000000 },
  ],
}

// ─── Format ───────────────────────────────────────────────────────────────────

const formatCOP = (value: number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value)

// ─── GoalCard (sortable) ──────────────────────────────────────────────────────

interface GoalCardProps {
  goal: Goal
  term: Term
  onEdit: () => void
  onDelete: () => void
}

const GoalCard = ({ goal, term, onEdit, onDelete }: GoalCardProps) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: goal.id })
  const cfg = TERM_CONFIG[term]

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className={`group bg-white border ${cfg.border} rounded-xl p-4 shadow-sm transition-all ${
        isDragging ? 'opacity-30 shadow-lg scale-95' : 'hover:shadow-md'
      }`}
    >
      <div className="flex items-start gap-2.5">
        {/* Drag handle */}
        <div
          {...listeners}
          className="mt-0.5 p-0.5 rounded text-secondary-300 hover:text-secondary-500 cursor-grab active:cursor-grabbing shrink-0 touch-none"
        >
          <GripVertical size={15} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-secondary-900 leading-snug">{goal.title}</p>
          {goal.description && (
            <p className="text-xs text-secondary-500 mt-1 leading-snug">{goal.description}</p>
          )}
          {goal.amount !== undefined && (
            <span className={`inline-block mt-2 text-xs font-semibold px-2 py-0.5 rounded-full ${cfg.badge}`}>
              {formatCOP(goal.amount)}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onEdit}
            className="p-1.5 rounded-lg text-secondary-400 hover:text-secondary-700 hover:bg-secondary-100 transition-colors"
          >
            <Edit2 size={13} />
          </button>
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onDelete}
            className="p-1.5 rounded-lg text-secondary-400 hover:text-error hover:bg-red-50 transition-colors"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── GoalCardOverlay (no sortable hooks, used in DragOverlay) ─────────────────

const GoalCardOverlay = ({ goal, term }: { goal: Goal; term: Term }) => {
  const cfg = TERM_CONFIG[term]
  return (
    <div className={`bg-white border-2 ${cfg.border} rounded-xl p-4 shadow-2xl rotate-1 cursor-grabbing`}>
      <div className="flex items-start gap-2.5">
        <div className="mt-0.5 p-0.5 text-secondary-400 shrink-0">
          <GripVertical size={15} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-secondary-900">{goal.title}</p>
          {goal.description && (
            <p className="text-xs text-secondary-500 mt-1">{goal.description}</p>
          )}
          {goal.amount !== undefined && (
            <span className={`inline-block mt-2 text-xs font-semibold px-2 py-0.5 rounded-full ${cfg.badge}`}>
              {formatCOP(goal.amount)}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── GoalColumn ───────────────────────────────────────────────────────────────

interface GoalColumnProps {
  term: Term
  goals: Goal[]
  isOver: boolean
  onAdd: () => void
  onEdit: (goal: Goal) => void
  onDelete: (id: string) => void
}

const GoalColumn = ({ term, goals, isOver, onAdd, onEdit, onDelete }: GoalColumnProps) => {
  const cfg = TERM_CONFIG[term]
  const goalIds = goals.map((g) => g.id)
  const total = goals.reduce((sum, g) => sum + (g.amount ?? 0), 0)
  const TermIcon = TERM_ICONS[term]

  const { setNodeRef } = useDroppable({ id: term })

  return (
    <div className={`flex flex-col bg-white rounded-xl shadow-sm border ${cfg.border} overflow-hidden`}>
      {/* Column header */}
      <div className={`${cfg.headerBg} px-4 py-4 border-b ${cfg.border}`}>
        <div className="flex items-center gap-2.5 mb-3">
          <div className={`p-2 rounded-lg ${cfg.iconBg}`}>
            <TermIcon size={17} className={cfg.iconText} />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-sm font-semibold text-secondary-900">{cfg.label}</h2>
            <p className="text-xs text-secondary-500">{cfg.sublabel}</p>
          </div>
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${cfg.badge}`}>
            {goals.length}
          </span>
        </div>
        {total > 0 && (
          <p className={`text-xl font-bold ${cfg.text}`}>{formatCOP(total)}</p>
        )}
      </div>

      {/* Cards drop area */}
      <div
        ref={setNodeRef}
        className={`flex-1 p-3 flex flex-col gap-2 min-h-36 transition-colors duration-150 ${
          isOver ? 'bg-secondary-50' : ''
        }`}
      >
        <SortableContext items={goalIds} strategy={verticalListSortingStrategy}>
          {goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              term={term}
              onEdit={() => onEdit(goal)}
              onDelete={() => onDelete(goal.id)}
            />
          ))}
        </SortableContext>

        {goals.length === 0 && (
          <div className="flex-1 flex items-center justify-center py-6 rounded-lg border-2 border-dashed border-secondary-100">
            <p className="text-xs text-secondary-400">Arrastra objetivos aquí</p>
          </div>
        )}
      </div>

      {/* Add button */}
      <div className="px-3 pb-3">
        <button
          onClick={onAdd}
          className={`w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium text-secondary-500 border border-dashed border-secondary-300 transition-colors ${cfg.addHover}`}
        >
          <Plus size={13} />
          Agregar objetivo
        </button>
      </div>
    </div>
  )
}

// ─── GoalForm (create / edit modal) ──────────────────────────────────────────

interface GoalFormProps {
  initialData?: Goal
  initialTerm: Term
  onConfirm: (title: string, description: string | undefined, amount: number | undefined, term: Term) => void
  onCancel: () => void
}

const GoalForm = ({ initialData, initialTerm, onConfirm, onCancel }: GoalFormProps) => {
  const [title, setTitle] = useState(initialData?.title ?? '')
  const [description, setDescription] = useState(initialData?.description ?? '')
  const [amount, setAmount] = useState(initialData?.amount?.toString() ?? '')
  const [term, setTerm] = useState<Term>(initialTerm)

  const handleSubmit = () => {
    if (!title.trim()) return
    const parsed = parseFloat(amount)
    onConfirm(
      title.trim(),
      description.trim() || undefined,
      !isNaN(parsed) && parsed > 0 ? parsed : undefined,
      term
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-secondary-700 mb-1.5">Objetivo *</label>
        <input
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSubmit() }}
          placeholder="Ej. Fondo de emergencia, Laptop nueva…"
          className="w-full border border-secondary-200 rounded-lg px-3 py-2.5 text-sm text-secondary-900 outline-none focus:ring-2 focus:ring-primary-300"
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-secondary-700 mb-1.5">Descripción (opcional)</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Detalla tu objetivo…"
          rows={2}
          className="w-full border border-secondary-200 rounded-lg px-3 py-2.5 text-sm text-secondary-900 outline-none focus:ring-2 focus:ring-primary-300 resize-none"
        />
      </div>

      {/* Amount */}
      <div>
        <label className="block text-sm font-medium text-secondary-700 mb-1.5">Monto objetivo (opcional)</label>
        <input
          type="number"
          min="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0"
          className="w-full border border-secondary-200 rounded-lg px-3 py-2.5 text-sm text-secondary-900 outline-none focus:ring-2 focus:ring-primary-300"
        />
      </div>

      {/* Term selector */}
      <div>
        <label className="block text-sm font-medium text-secondary-700 mb-2">Plazo</label>
        <div className="grid grid-cols-3 gap-2">
          {TERMS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTerm(t)}
              className={`py-2 rounded-lg text-xs font-medium border transition-colors ${
                term === t
                  ? TERM_CONFIG[t].selectedClass
                  : 'text-secondary-600 border-secondary-200 hover:bg-secondary-50'
              }`}
            >
              {TERM_CONFIG[t].label}
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-1">
        <button
          onClick={handleSubmit}
          disabled={!title.trim()}
          className="flex-1 py-2.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {initialData ? 'Guardar cambios' : 'Crear objetivo'}
        </button>
        <button
          onClick={onCancel}
          className="flex-1 py-2.5 bg-secondary-100 text-secondary-700 rounded-lg text-sm font-medium hover:bg-secondary-200 transition-colors"
        >
          Cancelar
        </button>
      </div>
    </div>
  )
}

// ─── Main view ────────────────────────────────────────────────────────────────

const Goals = () => {
  const [columns, setColumns] = useState<Columns>(INITIAL_COLUMNS)
  const [activeItem, setActiveItem] = useState<{ goal: Goal; term: Term } | null>(null)
  const [overColumn, setOverColumn] = useState<Term | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalInitialTerm, setModalInitialTerm] = useState<Term>('short')
  const [editingGoal, setEditingGoal] = useState<{ goal: Goal; term: Term } | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  )

  const findContainer = (id: UniqueIdentifier): Term | null => {
    if (TERMS.includes(id as Term)) return id as Term
    for (const term of TERMS) {
      if (columns[term].some((g) => g.id === id)) return term
    }
    return null
  }

  const handleDragStart = ({ active }: DragStartEvent) => {
    const term = findContainer(active.id)
    if (!term) return
    const goal = columns[term].find((g) => g.id === active.id)
    if (goal) setActiveItem({ goal, term })
  }

  const handleDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) { setOverColumn(null); return }

    const activeContainer = findContainer(active.id)
    const overContainer = findContainer(over.id)

    setOverColumn(overContainer)

    if (!activeContainer || !overContainer || activeContainer === overContainer) return

    setColumns((prev) => {
      const activeItems = prev[activeContainer]
      const overItems = prev[overContainer]
      const activeIndex = activeItems.findIndex((i) => i.id === active.id)
      const overIndex = overItems.findIndex((i) => i.id === over.id)
      const newIndex = overIndex >= 0 ? overIndex : overItems.length

      return {
        ...prev,
        [activeContainer]: activeItems.filter((i) => i.id !== active.id),
        [overContainer]: [
          ...overItems.slice(0, newIndex),
          activeItems[activeIndex],
          ...overItems.slice(newIndex),
        ],
      }
    })
  }

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveItem(null)
    setOverColumn(null)
    if (!over || active.id === over.id) return

    const activeContainer = findContainer(active.id)
    const overContainer = findContainer(over.id)
    if (!activeContainer || !overContainer || activeContainer !== overContainer) return

    setColumns((prev) => {
      const items = prev[activeContainer]
      const from = items.findIndex((i) => i.id === active.id)
      const to = items.findIndex((i) => i.id === over.id)
      if (from === to) return prev
      return { ...prev, [activeContainer]: arrayMove(items, from, to) }
    })
  }

  const openCreate = (term: Term) => {
    setEditingGoal(null)
    setModalInitialTerm(term)
    setIsModalOpen(true)
  }

  const openEdit = (goal: Goal, term: Term) => {
    setEditingGoal({ goal, term })
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingGoal(null)
  }

  const handleFormConfirm = (
    title: string,
    description: string | undefined,
    amount: number | undefined,
    term: Term
  ) => {
    if (editingGoal) {
      const updated = { ...editingGoal.goal, title, description, amount }
      const oldTerm = editingGoal.term
      setColumns((prev) => {
        if (oldTerm === term) {
          return { ...prev, [oldTerm]: prev[oldTerm].map((g) => g.id === updated.id ? updated : g) }
        }
        return {
          ...prev,
          [oldTerm]: prev[oldTerm].filter((g) => g.id !== updated.id),
          [term]: [...prev[term], updated],
        }
      })
    } else {
      const newGoal: Goal = { id: String(nextId++), title, description, amount }
      setColumns((prev) => ({ ...prev, [term]: [...prev[term], newGoal] }))
    }
    closeModal()
  }

  const handleDelete = (term: Term, id: string) => {
    setColumns((prev) => ({ ...prev, [term]: prev[term].filter((g) => g.id !== id) }))
  }

  const totalGoals = TERMS.reduce((sum, t) => sum + columns[t].length, 0)
  const totalAmount = TERMS.reduce(
    (sum, t) => sum + columns[t].reduce((s, g) => s + (g.amount ?? 0), 0),
    0
  )

  return (
    <div className="flex flex-col gap-6">
      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Objetivos</h1>
          <p className="text-sm text-secondary-500 mt-0.5">
            {totalGoals} objetivo{totalGoals !== 1 ? 's' : ''} · {formatCOP(totalAmount)} proyectados
          </p>
        </div>
        <button
          onClick={() => openCreate('short')}
          className="shrink-0 flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors shadow-sm"
        >
          <Plus size={16} />
          Nuevo objetivo
        </button>
      </div>

      {/* Kanban board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {TERMS.map((term) => (
            <GoalColumn
              key={term}
              term={term}
              goals={columns[term]}
              isOver={overColumn === term}
              onAdd={() => openCreate(term)}
              onEdit={(goal) => openEdit(goal, term)}
              onDelete={(id) => handleDelete(term, id)}
            />
          ))}
        </div>

        <DragOverlay dropAnimation={{ duration: 150, easing: 'ease' }}>
          {activeItem && (
            <GoalCardOverlay goal={activeItem.goal} term={activeItem.term} />
          )}
        </DragOverlay>
      </DndContext>

      {/* Create / Edit modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingGoal ? 'Editar objetivo' : 'Nuevo objetivo'}
      >
        <GoalForm
          key={editingGoal?.goal.id ?? 'new'}
          initialData={editingGoal?.goal}
          initialTerm={editingGoal?.term ?? modalInitialTerm}
          onConfirm={handleFormConfirm}
          onCancel={closeModal}
        />
      </Modal>
    </div>
  )
}

export default Goals
