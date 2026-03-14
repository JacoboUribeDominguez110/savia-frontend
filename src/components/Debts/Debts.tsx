import { useState } from 'react'
import { Plus, Check, X, TrendingUp, TrendingDown } from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

interface DebtItem {
  id: number
  name: string
  amount: number
  completed: boolean
}

// ─── Mock data ────────────────────────────────────────────────────────────────

let nextId = 10

const INITIAL_OWED_TO_ME: DebtItem[] = [
  { id: 1, name: 'Juan Pérez', amount: 150000, completed: false },
  { id: 2, name: 'María López', amount: 200000, completed: false },
  { id: 3, name: 'Pedro Ramírez', amount: 100000, completed: true },
]

const INITIAL_I_OWE: DebtItem[] = [
  { id: 4, name: 'Ana García', amount: 80000, completed: false },
  { id: 5, name: 'Carlos Mendoza', amount: 175000, completed: false },
  { id: 6, name: 'Sara Vargas', amount: 45000, completed: true },
]

// ─── Format ───────────────────────────────────────────────────────────────────

const formatCOP = (value: number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value)

// ─── DebtRow ─────────────────────────────────────────────────────────────────

interface DebtRowProps {
  item: DebtItem
  isGreen: boolean
  onToggle: () => void
  onRemove: () => void
}

const DebtRow = ({ item, isGreen, onToggle, onRemove }: DebtRowProps) => (
  <div
    onClick={onToggle}
    className={`flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer group transition-colors select-none ${
      item.completed ? 'opacity-60' : 'hover:bg-secondary-50'
    }`}
  >
    {/* Checkbox */}
    <div
      className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center transition-all ${
        item.completed
          ? isGreen
            ? 'bg-primary-500 border-primary-500'
            : 'bg-red-500 border-red-500'
          : 'border-secondary-300'
      }`}
    >
      {item.completed && <Check size={11} className="text-white" strokeWidth={3} />}
    </div>

    {/* Name */}
    <span
      className={`flex-1 text-sm font-medium transition-colors ${
        item.completed ? 'line-through text-secondary-400' : 'text-secondary-800'
      }`}
    >
      {item.name}
    </span>

    {/* Amount */}
    <span
      className={`text-sm font-semibold shrink-0 transition-colors ${
        item.completed
          ? 'line-through text-secondary-400'
          : isGreen
            ? 'text-primary-600'
            : 'text-red-500'
      }`}
    >
      {formatCOP(item.amount)}
    </span>

    {/* Remove */}
    <button
      onClick={(e) => { e.stopPropagation(); onRemove() }}
      className="p-1 rounded text-secondary-300 hover:text-error hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all shrink-0"
    >
      <X size={12} />
    </button>
  </div>
)

// ─── DebtList ─────────────────────────────────────────────────────────────────

interface DebtListProps {
  title: string
  subtitle: string
  items: DebtItem[]
  isGreen: boolean
  onToggle: (id: number) => void
  onAdd: (name: string, amount: number) => void
  onRemove: (id: number) => void
}

const DebtList = ({ title, subtitle, items, isGreen, onToggle, onAdd, onRemove }: DebtListProps) => {
  const [isAdding, setIsAdding] = useState(false)
  const [nameInput, setNameInput] = useState('')
  const [amountInput, setAmountInput] = useState('')

  const pending = items.filter((i) => !i.completed)
  const completed = items.filter((i) => i.completed)
  const pendingTotal = pending.reduce((sum, i) => sum + i.amount, 0)

  const handleAdd = () => {
    const amount = parseFloat(amountInput)
    if (nameInput.trim() && !isNaN(amount) && amount > 0) {
      onAdd(nameInput.trim(), amount)
      setNameInput('')
      setAmountInput('')
      setIsAdding(false)
    }
  }

  const handleCancelAdd = () => {
    setNameInput('')
    setAmountInput('')
    setIsAdding(false)
  }

  const borderColor = isGreen ? 'border-primary-200' : 'border-red-200'
  const headerBg = isGreen ? 'bg-primary-50' : 'bg-red-50'
  const iconBg = isGreen ? 'bg-primary-100' : 'bg-red-100'
  const iconText = isGreen ? 'text-primary-600' : 'text-red-500'
  const totalText = isGreen ? 'text-primary-600' : 'text-red-500'
  const addHoverClass = isGreen
    ? 'hover:border-primary-400 hover:text-primary-600 hover:bg-primary-50'
    : 'hover:border-red-400 hover:text-red-500 hover:bg-red-50'

  return (
    <div className={`flex flex-col bg-white rounded-xl shadow-sm border ${borderColor} overflow-hidden flex-1`}>
      {/* Header */}
      <div className={`${headerBg} px-5 py-4 border-b ${borderColor}`}>
        <div className="flex items-center gap-3 mb-3">
          <div className={`p-2 rounded-lg ${iconBg}`}>
            {isGreen
              ? <TrendingUp size={18} className={iconText} />
              : <TrendingDown size={18} className={iconText} />
            }
          </div>
          <div>
            <h2 className="text-base font-semibold text-secondary-900">{title}</h2>
            <p className="text-xs text-secondary-500">{subtitle}</p>
          </div>
        </div>
        <div>
          <p className="text-xs text-secondary-500 mb-0.5">
            {pending.length} pendiente{pending.length !== 1 ? 's' : ''}
            {completed.length > 0 && ` · ${completed.length} saldada${completed.length !== 1 ? 's' : ''}`}
          </p>
          <p className={`text-2xl font-bold ${totalText}`}>{formatCOP(pendingTotal)}</p>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 py-2">
        {/* Empty state */}
        {items.length === 0 && !isAdding && (
          <p className="text-sm text-secondary-400 text-center py-8">Sin registros</p>
        )}

        {/* Pending */}
        {pending.map((item) => (
          <DebtRow
            key={item.id}
            item={item}
            isGreen={isGreen}
            onToggle={() => onToggle(item.id)}
            onRemove={() => onRemove(item.id)}
          />
        ))}

        {/* Divider between pending and completed */}
        {pending.length > 0 && completed.length > 0 && (
          <div className="mx-4 my-2 border-t border-dashed border-secondary-200" />
        )}

        {/* Completed */}
        {completed.map((item) => (
          <DebtRow
            key={item.id}
            item={item}
            isGreen={isGreen}
            onToggle={() => onToggle(item.id)}
            onRemove={() => onRemove(item.id)}
          />
        ))}

        {/* Inline add form */}
        {isAdding && (
          <div className="px-4 pt-2 pb-1 flex flex-col gap-2">
            <input
              autoFocus
              placeholder="Nombre de la persona"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="text-sm border border-secondary-200 rounded-lg px-3 py-2 text-secondary-900 outline-none focus:ring-2 focus:ring-primary-300 w-full"
            />
            <div className="flex gap-2">
              <input
                placeholder="Monto"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleAdd() }}
                type="number"
                min="0"
                className="text-sm border border-secondary-200 rounded-lg px-3 py-2 text-secondary-900 outline-none focus:ring-2 focus:ring-primary-300 flex-1"
              />
              <button
                onClick={handleAdd}
                className="px-3 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors"
              >
                <Check size={15} />
              </button>
              <button
                onClick={handleCancelAdd}
                className="px-3 py-2 bg-secondary-100 text-secondary-600 rounded-lg text-sm font-medium hover:bg-secondary-200 transition-colors"
              >
                <X size={15} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer add button */}
      {!isAdding && (
        <div className="px-4 pb-4 pt-2">
          <button
            onClick={() => setIsAdding(true)}
            className={`w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium text-secondary-500 border border-dashed border-secondary-300 transition-colors ${addHoverClass}`}
          >
            <Plus size={14} />
            Agregar
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Main view ────────────────────────────────────────────────────────────────

const Debts = () => {
  const [owedToMe, setOwedToMe] = useState<DebtItem[]>(INITIAL_OWED_TO_ME)
  const [iOwe, setIOwe] = useState<DebtItem[]>(INITIAL_I_OWE)

  const toggle = (setter: React.Dispatch<React.SetStateAction<DebtItem[]>>) => (id: number) =>
    setter((prev) => prev.map((item) => item.id === id ? { ...item, completed: !item.completed } : item))

  const add = (setter: React.Dispatch<React.SetStateAction<DebtItem[]>>) => (name: string, amount: number) =>
    setter((prev) => [...prev, { id: nextId++, name, amount, completed: false }])

  const remove = (setter: React.Dispatch<React.SetStateAction<DebtItem[]>>) => (id: number) =>
    setter((prev) => prev.filter((item) => item.id !== id))

  const totalOwedToMe = owedToMe.filter((i) => !i.completed).reduce((sum, i) => sum + i.amount, 0)
  const totalIOwe = iOwe.filter((i) => !i.completed).reduce((sum, i) => sum + i.amount, 0)
  const netBalance = totalOwedToMe - totalIOwe

  return (
    <div className="flex flex-col gap-6">
      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Deudas</h1>
          <p className="text-sm text-secondary-500 mt-0.5">Lleva el control de quién te debe y a quién le debes</p>
        </div>

        {/* Net balance chip */}
        <div className={`shrink-0 px-4 py-2 rounded-xl border text-sm font-semibold ${
          netBalance >= 0
            ? 'bg-primary-50 border-primary-200 text-primary-700'
            : 'bg-red-50 border-red-200 text-red-600'
        }`}>
          Balance neto: {netBalance >= 0 ? '+' : ''}{formatCOP(netBalance)}
        </div>
      </div>

      {/* Two-column debt lists */}
      <div className="flex flex-col md:flex-row gap-5 items-start">
        <DebtList
          title="Me deben"
          subtitle="Personas que te adeudan dinero"
          items={owedToMe}
          isGreen={true}
          onToggle={toggle(setOwedToMe)}
          onAdd={add(setOwedToMe)}
          onRemove={remove(setOwedToMe)}
        />
        <DebtList
          title="Yo debo"
          subtitle="Personas a las que les debes dinero"
          items={iOwe}
          isGreen={false}
          onToggle={toggle(setIOwe)}
          onAdd={add(setIOwe)}
          onRemove={remove(setIOwe)}
        />
      </div>
    </div>
  )
}

export default Debts
