import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { TutorialConfig } from './tutorials.config'

interface Props {
    config: TutorialConfig
    step: number
    onNext: () => void
    onPrev: () => void
    onClose: () => void
}

const TutorialModal = ({ config, step, onNext, onPrev, onClose }: Props) => {
    const current = config.steps[step]
    const isLast = step === config.steps.length - 1

    return (
        <>
            <div className="fixed inset-0 bg-black/40 z-50" onClick={onClose} />
            <div className="fixed inset-x-6 bottom-6 z-50 bg-white dark:bg-secondary-900 rounded-2xl shadow-2xl max-w-sm mx-auto overflow-hidden">
                <div className="flex items-center justify-between px-4 pt-4 pb-2">
                    <span className="text-xs font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wider">
                        {config.title}
                    </span>
                    <button
                        onClick={onClose}
                        className="p-1 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-200 transition-colors"
                    >
                        <X size={15} />
                    </button>
                </div>

                <div className="px-4 pb-4">
                    {current.icon && (
                        <div className="text-3xl mb-3">{current.icon}</div>
                    )}
                    <h3 className="text-base font-semibold text-secondary-900 dark:text-white mb-1.5">
                        {current.title}
                    </h3>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400 leading-relaxed">
                        {current.description}
                    </p>
                    {current.action && (
                        <div className="mt-3 flex items-start gap-2 bg-primary-50 dark:bg-primary-900/20 rounded-lg px-3 py-2">
                            <span className="text-primary-500 text-sm shrink-0">👉</span>
                            <p className="text-xs font-medium text-primary-700 dark:text-primary-300 leading-relaxed">{current.action}</p>
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-between px-4 py-3 border-t border-secondary-100 dark:border-secondary-700">
                    <div className="flex gap-1.5">
                        {config.steps.map((_, i) => (
                            <div
                                key={i}
                                className={`h-1.5 rounded-full transition-all ${
                                    i === step
                                        ? 'w-5 bg-primary-500'
                                        : 'w-1.5 bg-secondary-200 dark:bg-secondary-700'
                                }`}
                            />
                        ))}
                    </div>

                    <div className="flex items-center gap-2">
                        {step > 0 && (
                            <button
                                onClick={onPrev}
                                className="p-1.5 rounded-lg text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-200 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
                            >
                                <ChevronLeft size={16} />
                            </button>
                        )}
                        <button
                            onClick={onNext}
                            className="flex items-center gap-1.5 px-4 py-1.5 bg-primary-500 hover:bg-primary-600 text-white text-sm font-medium rounded-xl transition-colors"
                        >
                            {isLast ? 'Entendido' : 'Siguiente'}
                            {!isLast && <ChevronRight size={14} />}
                        </button>
                    </div>
                </div>
            </div>
        </>
    )
}

export default TutorialModal
