import { DollarSign, RefreshCw } from 'lucide-react'

interface ServerWakeupOverlayProps {
    visible: boolean
}

const ServerWakeupOverlay = ({ visible }: ServerWakeupOverlayProps) => {
    if (!visible) return null

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/90 dark:bg-secondary-900/90 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-6 px-8 text-center max-w-xs">
                <div className="relative">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center">
                        <DollarSign size={28} className="text-white" />
                    </div>
                    <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-4 w-4 bg-primary-500" />
                    </span>
                </div>

                <div className="space-y-2">
                    <p className="text-base font-semibold text-secondary-900 dark:text-white">
                        Despertando el servidor
                    </p>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400 leading-relaxed">
                        El servidor estuvo inactivo y está arrancando. Esto puede tardar hasta 30 segundos.
                    </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-secondary-400 dark:text-secondary-500">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary-400 animate-bounce [animation-delay:0ms]" />
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary-400 animate-bounce [animation-delay:150ms]" />
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary-400 animate-bounce [animation-delay:300ms]" />
                </div>

                <button
                    onClick={() => window.location.reload()}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-secondary-200 dark:border-secondary-700 text-sm font-medium text-secondary-700 dark:text-secondary-200 hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors"
                >
                    <RefreshCw size={14} />
                    Reintentar
                </button>
            </div>
        </div>
    )
}

export default ServerWakeupOverlay
