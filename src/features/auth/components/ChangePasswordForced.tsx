import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { Lock, Eye, EyeOff, Loader2 } from 'lucide-react'
import { changePasswordForced } from '../api/auth.api'
import { setCredentials } from '../store/auth.slice'
import type { RootState } from '../../../store'

const ChangePasswordForced = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const user = useSelector((state: RootState) => state.auth.user)
    const token = useSelector((state: RootState) => state.auth.token)

    const [newPassword, setNewPassword] = useState('')
    const [confirm, setConfirm] = useState('')
    const [showNew, setShowNew] = useState(false)
    const [showConfirm, setShowConfirm] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const isValid = newPassword.length >= 8 && newPassword === confirm

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!isValid || !user || !token) return
        setIsLoading(true)
        setError(null)
        try {
            await changePasswordForced(newPassword)
            dispatch(setCredentials({ user: { ...user, must_change_password: false }, token }))
            navigate('/dashboard', { replace: true })
        } catch {
            setError('No se pudo actualizar la contraseña. Intenta de nuevo.')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-secondary-50 dark:bg-secondary-900 px-4">
            <div className="w-full max-w-md bg-white dark:bg-secondary-800 rounded-2xl shadow-lg p-8 space-y-6">
                <div className="text-center space-y-2">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 mx-auto">
                        <Lock size={22} className="text-primary-600" />
                    </div>
                    <h1 className="text-xl font-bold text-secondary-900 dark:text-white">Cambia tu contraseña</h1>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400">
                        Es tu primer ingreso. Elige una contraseña segura para continuar.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1">
                        <label className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Nueva contraseña</label>
                        <div className="relative">
                            <input
                                type={showNew ? 'text' : 'password'}
                                value={newPassword}
                                onChange={e => setNewPassword(e.target.value)}
                                placeholder="Mínimo 8 caracteres"
                                className="w-full px-3 py-2.5 pr-10 border border-secondary-200 dark:border-secondary-600 rounded-xl bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                            />
                            <button type="button" onClick={() => setShowNew(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-400">
                                {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Confirmar contraseña</label>
                        <div className="relative">
                            <input
                                type={showConfirm ? 'text' : 'password'}
                                value={confirm}
                                onChange={e => setConfirm(e.target.value)}
                                placeholder="Repite la contraseña"
                                className="w-full px-3 py-2.5 pr-10 border border-secondary-200 dark:border-secondary-600 rounded-xl bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                            />
                            <button type="button" onClick={() => setShowConfirm(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-400">
                                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                        {confirm && newPassword !== confirm && (
                            <p className="text-xs text-error">Las contraseñas no coinciden</p>
                        )}
                    </div>

                    {error && <p className="text-sm text-error">{error}</p>}

                    <button
                        type="submit"
                        disabled={!isValid || isLoading}
                        className="w-full py-2.5 bg-primary-600 text-white text-sm font-semibold rounded-xl hover:bg-primary-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                    >
                        {isLoading && <Loader2 size={16} className="animate-spin" />}
                        Guardar contraseña
                    </button>
                </form>
            </div>
        </div>
    )
}

export default ChangePasswordForced
