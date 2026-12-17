import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react'
import { CheckCircle, XCircle, Info, AlertTriangle, X } from 'lucide-react'

type ToastSeverity = 'success' | 'error' | 'info' | 'warn'

type ToastMessage = {
  id: string
  severity: ToastSeverity
  summary: string
  detail: string
  exiting: boolean
}

type ToastContextType = {
  showSuccess: (summary: string, detail?: string) => void
  showError: (summary: string, detail?: string) => void
  showInfo: (summary: string, detail?: string) => void
  showWarn: (summary: string, detail?: string) => void
}

const TOAST_LIFE = 3000
const EXIT_DURATION = 300

const ToastContext = createContext<ToastContextType | null>(null)

const severityConfig: Record<ToastSeverity, {
  icon: React.ReactNode
  containerClass: string
  iconClass: string
  titleClass: string
}> = {
  success: {
    icon: <CheckCircle size={18} />,
    containerClass: 'bg-white dark:bg-secondary-800 border-l-4 border-primary-500',
    iconClass: 'text-primary-500',
    titleClass: 'text-primary-700 dark:text-primary-400',
  },
  error: {
    icon: <XCircle size={18} />,
    containerClass: 'bg-white dark:bg-secondary-800 border-l-4 border-red-500',
    iconClass: 'text-red-500',
    titleClass: 'text-red-700 dark:text-red-400',
  },
  info: {
    icon: <Info size={18} />,
    containerClass: 'bg-white dark:bg-secondary-800 border-l-4 border-blue-500',
    iconClass: 'text-blue-500',
    titleClass: 'text-blue-700 dark:text-blue-400',
  },
  warn: {
    icon: <AlertTriangle size={18} />,
    containerClass: 'bg-white dark:bg-secondary-800 border-l-4 border-yellow-500',
    iconClass: 'text-yellow-500',
    titleClass: 'text-yellow-700 dark:text-yellow-400',
  },
}

const ToastItem = ({ toast, onDismiss }: { toast: ToastMessage; onDismiss: (id: string) => void }) => {
  const config = severityConfig[toast.severity]

  return (
    <div
      className={`
        flex items-start gap-3 w-80 max-w-[calc(100vw-2rem)] px-4 py-3 rounded-xl shadow-lg
        ${config.containerClass}
        transition-all duration-300
        ${toast.exiting ? 'opacity-0 translate-x-4' : 'opacity-100 translate-x-0'}
      `}
    >
      <span className={`mt-0.5 shrink-0 ${config.iconClass}`}>{config.icon}</span>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold leading-tight ${config.titleClass}`}>{toast.summary}</p>
        {toast.detail && (
          <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5 leading-snug">{toast.detail}</p>
        )}
      </div>
      <button
        onClick={() => onDismiss(toast.id)}
        className="shrink-0 mt-0.5 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors"
        aria-label="Cerrar"
      >
        <X size={14} />
      </button>
    </div>
  )
}

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map())

  const dismiss = useCallback((id: string) => {
    setToasts(prev => prev.map(t => t.id === id ? { ...t, exiting: true } : t))
    const timer = setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
      timersRef.current.delete(id)
    }, EXIT_DURATION)
    timersRef.current.set(`exit-${id}`, timer)
  }, [])

  const show = useCallback((severity: ToastSeverity, summary: string, detail = '') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`
    setToasts(prev => [...prev, { id, severity, summary, detail, exiting: false }])

    const timer = setTimeout(() => dismiss(id), TOAST_LIFE)
    timersRef.current.set(id, timer)
  }, [dismiss])

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach(t => clearTimeout(t))
    }
  }, [])

  return (
    <ToastContext.Provider
      value={{
        showSuccess: (s, d = '') => show('success', s, d),
        showError: (s, d = '') => show('error', s, d),
        showInfo: (s, d = '') => show('info', s, d),
        showWarn: (s, d = '') => show('warn', s, d),
      }}
    >
      {children}
      {toasts.length > 0 && (
        <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 items-end pointer-events-none">
          {toasts.map(toast => (
            <div key={toast.id} className="pointer-events-auto">
              <ToastItem toast={toast} onDismiss={dismiss} />
            </div>
          ))}
        </div>
      )}
    </ToastContext.Provider>
  )
}

export const useToast = () => {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast debe usarse dentro de ToastProvider')
  }
  return context
}
