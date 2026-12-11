import { useEffect, useState } from 'react'
import { X, Share, Download } from 'lucide-react'

type Platform = 'ios' | 'android' | null

const isStandalone = () =>
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true

const detectPlatform = (): Platform => {
    const ua = navigator.userAgent.toLowerCase()
    if (/iphone|ipad|ipod/.test(ua)) return 'ios'
    if (/android/.test(ua)) return 'android'
    return null
}

const DISMISSED_KEY = 'savia_install_dismissed'

const InstallPrompt = () => {
    const [platform, setPlatform] = useState<Platform>(null)
    const [deferredPrompt, setDeferredPrompt] = useState<Event & { prompt: () => void } | null>(null)
    const [visible, setVisible] = useState(false)

    useEffect(() => {
        if (isStandalone()) return
        if (sessionStorage.getItem(DISMISSED_KEY)) return

        const p = detectPlatform()
        setPlatform(p)

        if (p === 'ios') {
            setVisible(true)
            return
        }

        const handler = (e: Event) => {
            e.preventDefault()
            setDeferredPrompt(e as Event & { prompt: () => void })
            setVisible(true)
        }
        window.addEventListener('beforeinstallprompt', handler)
        return () => window.removeEventListener('beforeinstallprompt', handler)
    }, [])

    const handleInstall = async () => {
        if (!deferredPrompt) return
        deferredPrompt.prompt()
        setVisible(false)
    }

    const handleDismiss = () => {
        sessionStorage.setItem(DISMISSED_KEY, '1')
        setVisible(false)
    }

    if (!visible) return null

    return (
        <div className="fixed bottom-4 left-4 right-4 z-50 max-w-sm mx-auto">
            <div className="bg-secondary-900 dark:bg-secondary-800 text-white rounded-2xl shadow-2xl px-4 py-3.5 flex items-start gap-3 border border-secondary-700">
                <div className="p-1.5 bg-primary-500/20 rounded-xl shrink-0 mt-0.5">
                    <Download size={16} className="text-primary-400" />
                </div>

                <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white">Instalar Savia</p>
                    {platform === 'ios' ? (
                        <p className="text-xs text-secondary-400 mt-0.5 leading-relaxed">
                            Toca <Share size={11} className="inline mb-0.5" /> en la barra de Safari y luego{' '}
                            <span className="text-secondary-200">"Añadir a pantalla de inicio"</span>
                        </p>
                    ) : (
                        <p className="text-xs text-secondary-400 mt-0.5">
                            Ábrela como app nativa sin el navegador
                        </p>
                    )}
                    {platform === 'android' && (
                        <button
                            onClick={handleInstall}
                            className="mt-2 px-3 py-1.5 bg-primary-500 hover:bg-primary-600 text-white text-xs font-semibold rounded-lg transition-colors"
                        >
                            Instalar
                        </button>
                    )}
                </div>

                <button
                    onClick={handleDismiss}
                    className="p-1 text-secondary-500 hover:text-secondary-300 transition-colors shrink-0"
                >
                    <X size={15} />
                </button>
            </div>
        </div>
    )
}

export default InstallPrompt
