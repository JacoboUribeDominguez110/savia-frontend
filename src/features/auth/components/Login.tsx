import { useEffect, useState } from 'react'
import { DollarSign, Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useLogin } from '../hooks/useLogin'
import type { RootState } from '../../../store'

const Login = () => {
    const { email, setEmail, password, setPassword, remember, setRemember, isLoading, error, isValid, handleSubmit } = useLogin()
    const { t } = useTranslation()
    const navigate = useNavigate()
    const authToken = useSelector((state: RootState) => state.auth.token)

    useEffect(() => {
        if (authToken) navigate('/dashboard', { replace: true })
    }, [authToken, navigate])
    const [showPassword, setShowPassword] = useState(false)

    return (
        <div className="min-h-screen bg-gradient-to-br from-secondary-50 to-primary-50 dark:from-secondary-900 dark:to-secondary-800 flex items-center justify-center p-4">
            <div className="w-full max-w-sm">
                <div className="bg-white dark:bg-secondary-800 rounded-2xl shadow-xl overflow-hidden">

                    <div className="relative bg-secondary-900 px-8 pt-8 pb-10 overflow-hidden">
                        <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-white/5" />
                        <div className="absolute -bottom-10 -left-4 w-48 h-48 rounded-full bg-white/5" />
                        <div className="absolute top-4 right-16 w-12 h-12 rounded-full bg-primary-500/20" />

                        <div className="relative">
                            <div className="flex items-center gap-2.5 mb-6">
                                <div className="p-2 rounded-xl bg-gradient-to-br from-primary-400 to-accent-500 shadow-lg shadow-primary-900/30">
                                    <DollarSign size={18} className="text-white" />
                                </div>
                                <h1 className="text-white text-lg font-bold tracking-tight">
                                    Finanzas{' '}
                                    <span className="text-primary-400">Personales</span>
                                </h1>
                            </div>

                            <p className="text-white text-xl font-semibold leading-tight">
                                {t('auth.login.title')}
                            </p>
                            <p className="text-secondary-400 text-sm mt-1">
                                {t('auth.login.subtitle')}
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="px-8 py-7 space-y-5">
                        <div>
                            <label className="block text-xs font-semibold text-secondary-600 dark:text-secondary-400 uppercase tracking-wide mb-2">
                                {t('auth.login.emailLabel')}
                            </label>
                            <div className="relative">
                                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-400 pointer-events-none" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    placeholder={t('auth.login.emailPlaceholder')}
                                    autoComplete="email"
                                    disabled={isLoading}
                                    className="w-full pl-10 pr-4 py-2.5 border border-secondary-200 dark:border-secondary-600 rounded-xl text-sm bg-white dark:bg-secondary-700 text-secondary-800 dark:text-white placeholder:text-secondary-300 dark:placeholder:text-secondary-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:opacity-60 transition-all"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-secondary-600 dark:text-secondary-400 uppercase tracking-wide mb-2">
                                {t('auth.login.passwordLabel')}
                            </label>
                            <div className="relative">
                                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-400 pointer-events-none" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    autoComplete="current-password"
                                    disabled={isLoading}
                                    className="w-full pl-10 pr-11 py-2.5 border border-secondary-200 dark:border-secondary-600 rounded-xl text-sm bg-white dark:bg-secondary-700 text-secondary-800 dark:text-white placeholder:text-secondary-300 dark:placeholder:text-secondary-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:opacity-60 transition-all"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(v => !v)}
                                    tabIndex={-1}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-secondary-400 hover:text-secondary-600 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2 cursor-pointer group">
                                <div className="relative">
                                    <input
                                        type="checkbox"
                                        checked={remember}
                                        onChange={e => setRemember(e.target.checked)}
                                        className="sr-only"
                                    />
                                    <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all ${remember
                                        ? 'bg-primary-500 border-primary-500'
                                        : 'border-secondary-300 group-hover:border-primary-400'
                                    }`}>
                                        {remember && (
                                            <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 12 12">
                                                <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        )}
                                    </div>
                                </div>
                                <span className="text-sm text-secondary-600 dark:text-secondary-300">{t('auth.login.rememberMe')}</span>
                            </label>

                            <button
                                type="button"
                                className="text-sm text-primary-600 hover:text-primary-700 font-medium transition-colors"
                            >
                                {t('auth.login.forgotPassword')}
                            </button>
                        </div>

                        {error && (
                            <div className="flex items-center gap-2.5 p-3 bg-red-50 border border-red-200 rounded-xl">
                                <AlertCircle size={15} className="text-red-500 shrink-0" />
                                <p className="text-sm text-red-600">{error}</p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={!isValid || isLoading}
                            className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl hover:from-primary-600 hover:to-primary-700 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-primary-500/25 text-sm"
                        >
                            {isLoading ? t('auth.login.submitting') : t('auth.login.submit')}
                            {!isLoading && <ArrowRight size={15} />}
                        </button>
                    </form>
                </div>

                <p className="text-center text-xs text-secondary-400 dark:text-secondary-500 mt-5">
                    {t('auth.login.securityNote')}
                </p>
            </div>
        </div>
    )
}

export default Login
