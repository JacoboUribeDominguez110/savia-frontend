import { useState } from 'react'
import { useSelector } from 'react-redux'
import { useMutation } from '@tanstack/react-query'
import { MessageSquarePlus, X, Loader2, Check } from 'lucide-react'
import type { RootState } from '../../../store'
import { submitFeedback, type SubmitFeedbackPayload } from '../api/feedback.api'

const MODULES = [
    'Dashboard', 'Gastos', 'Transacciones', 'Presupuesto', 'Gráficas',
    'Deudas', 'Metas', 'Proyecciones', 'Eventos', 'Bolsillos', 'Otro',
]

const FeedbackButton = () => {
    const user = useSelector((state: RootState) => state.auth.user)
    const [open, setOpen] = useState(false)
    const [type, setType] = useState<'bug' | 'improvement'>('bug')
    const [module, setModule] = useState('')
    const [description, setDescription] = useState('')
    const [severity, setSeverity] = useState<'low' | 'medium' | 'high' | ''>('')
    const [motivation, setMotivation] = useState('')
    const [done, setDone] = useState(false)

    if (!user?.is_beta_tester) return null

    const mutation = useMutation({
        mutationFn: () => {
            const payload: SubmitFeedbackPayload = {
                type,
                description: description.trim(),
                ...(module && { module }),
                ...(severity && { severity }),
                ...(motivation.trim() && { motivation: motivation.trim() }),
            }
            return submitFeedback(payload)
        },
        onSuccess: () => {
            setDone(true)
            setTimeout(() => {
                setOpen(false)
                setDone(false)
                setType('bug')
                setModule('')
                setDescription('')
                setSeverity('')
                setMotivation('')
            }, 1800)
        },
    })

    const isValid = description.trim().length >= 10

    return (
        <>
            <button
                onClick={() => setOpen(true)}
                className="fixed bottom-24 right-4 z-40 flex items-center gap-2 px-3 py-2 bg-accent-600 text-white rounded-full shadow-lg hover:bg-accent-700 transition-all duration-200 text-sm font-medium"
                title="Enviar feedback"
            >
                <MessageSquarePlus size={16} />
                <span className="hidden sm:block">Feedback</span>
            </button>

            {open && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md bg-white dark:bg-secondary-800 rounded-2xl shadow-xl p-5 space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-base font-semibold text-secondary-900 dark:text-white">Enviar feedback</h2>
                            <button onClick={() => setOpen(false)} className="text-secondary-400 hover:text-secondary-600"><X size={18} /></button>
                        </div>

                        {done ? (
                            <div className="flex flex-col items-center py-6 gap-3">
                                <div className="p-3 rounded-full bg-green-100 dark:bg-green-900/30">
                                    <Check size={22} className="text-green-600" />
                                </div>
                                <p className="text-sm font-medium text-secondary-900 dark:text-white">Gracias por tu reporte</p>
                            </div>
                        ) : (
                            <form onSubmit={e => { e.preventDefault(); mutation.mutate() }} className="space-y-3">
                                <div className="flex rounded-xl overflow-hidden border border-secondary-200 dark:border-secondary-600">
                                    {(['bug', 'improvement'] as const).map(t => (
                                        <button
                                            key={t}
                                            type="button"
                                            onClick={() => setType(t)}
                                            className={`flex-1 py-2 text-sm font-medium transition-colors ${
                                                type === t
                                                    ? 'bg-primary-600 text-white'
                                                    : 'bg-white dark:bg-secondary-700 text-secondary-600 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-600'
                                            }`}
                                        >
                                            {t === 'bug' ? 'Bug' : 'Mejora'}
                                        </button>
                                    ))}
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                    <div className="space-y-1">
                                        <label className="text-xs font-medium text-secondary-600 dark:text-secondary-400">Módulo</label>
                                        <select
                                            value={module}
                                            onChange={e => setModule(e.target.value)}
                                            className="w-full px-3 py-2 border border-secondary-200 dark:border-secondary-600 rounded-xl bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                                        >
                                            <option value="">— Opcional —</option>
                                            {MODULES.map(m => <option key={m} value={m}>{m}</option>)}
                                        </select>
                                    </div>
                                    {type === 'bug' && (
                                        <div className="space-y-1">
                                            <label className="text-xs font-medium text-secondary-600 dark:text-secondary-400">Severidad</label>
                                            <select
                                                value={severity}
                                                onChange={e => setSeverity(e.target.value as 'low' | 'medium' | 'high' | '')}
                                                className="w-full px-3 py-2 border border-secondary-200 dark:border-secondary-600 rounded-xl bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                                            >
                                                <option value="">— Opcional —</option>
                                                <option value="low">Baja</option>
                                                <option value="medium">Media</option>
                                                <option value="high">Alta</option>
                                            </select>
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-medium text-secondary-600 dark:text-secondary-400">
                                        Descripción <span className="text-secondary-400">(mín. 10 caracteres)</span>
                                    </label>
                                    <textarea
                                        value={description}
                                        onChange={e => setDescription(e.target.value)}
                                        rows={3}
                                        placeholder={type === 'bug' ? 'Describe qué ocurrió y cómo reproducirlo…' : 'Describe la mejora que propones…'}
                                        className="w-full px-3 py-2 border border-secondary-200 dark:border-secondary-600 rounded-xl bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 resize-none"
                                    />
                                </div>

                                {type === 'improvement' && (
                                    <div className="space-y-1">
                                        <label className="text-xs font-medium text-secondary-600 dark:text-secondary-400">Motivación (opcional)</label>
                                        <input
                                            value={motivation}
                                            onChange={e => setMotivation(e.target.value)}
                                            placeholder="¿Por qué sería útil?"
                                            className="w-full px-3 py-2 border border-secondary-200 dark:border-secondary-600 rounded-xl bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                                        />
                                    </div>
                                )}

                                {mutation.isError && (
                                    <p className="text-xs text-red-500">Error al enviar. Intenta de nuevo.</p>
                                )}

                                <button
                                    type="submit"
                                    disabled={!isValid || mutation.isPending}
                                    className="w-full py-2.5 bg-primary-600 text-white text-sm font-semibold rounded-xl hover:bg-primary-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
                                >
                                    {mutation.isPending && <Loader2 size={14} className="animate-spin" />}
                                    Enviar
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </>
    )
}

export default FeedbackButton
