import { createContext, useContext, useRef } from 'react'
import { Toast } from 'primereact/toast'

type ToastSeverity = 'success' | 'error' | 'info' | 'warn'

type ToastContextType = {
  showSuccess: (summary: string, detail: string) => void
  showError: (summary: string, detail: string) => void
  showInfo: (summary: string, detail: string) => void
  showWarn: (summary: string, detail: string) => void
}

const ToastContext = createContext<ToastContextType | null>(null)

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const toastRef = useRef<Toast>(null)

  const show = (severity: ToastSeverity, summary: string, detail: string) => {
    toastRef.current?.show({ severity, summary, detail, life: 3000 })
  }

  return (
    <ToastContext.Provider
      value={{
        showSuccess: (s, d) => show('success', s, d),
        showError: (s, d) => show('error', s, d),
        showInfo: (s, d) => show('info', s, d),
        showWarn: (s, d) => show('warn', s, d),
      }}
    >
      <Toast ref={toastRef} />
      {children}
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
