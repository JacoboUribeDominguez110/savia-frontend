import { Save, X } from 'lucide-react'

interface PendingChangesButtonProps {
  totalChanges: number
  onSave: () => void
  onDiscard: () => void
  isLoading: boolean
}

const PendingChangesButton = ({ totalChanges, onSave, onDiscard, isLoading }: PendingChangesButtonProps) => {
  if (totalChanges === 0) return null

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 animate-in slide-in-from-bottom duration-300">
      <div className="bg-white shadow-2xl rounded-full px-6 py-3 flex gap-3 items-center border border-secondary-200">
        <button
          onClick={onDiscard}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-secondary-700 hover:bg-secondary-100 rounded-full transition-colors disabled:opacity-50"
        >
          <X size={16} />
          Descartar
        </button>
        <button
          onClick={onSave}
          disabled={isLoading}
          className="flex items-center gap-2 px-6 py-2 text-sm font-medium text-white bg-primary-500 hover:bg-primary-600 rounded-full transition-colors shadow-lg disabled:opacity-50"
        >
          <Save size={16} />
          Guardar {totalChanges} {totalChanges === 1 ? 'cambio' : 'cambios'}
        </button>
      </div>
    </div>
  )
}

export default PendingChangesButton
