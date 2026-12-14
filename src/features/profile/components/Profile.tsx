import { useState, useEffect } from 'react'
import { User, Lock, Settings, Check, Eye, EyeOff, DollarSign } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useProfile } from '../hooks/useProfile'
import { SUPPORTED_CURRENCIES, SUPPORTED_TIMEZONES } from '../types/profile.types'
import UserAvatar from '../../../widgets/account/components/UserAvatar'

const SectionCard = ({ icon: Icon, title, children }: { icon: typeof User; title: string; children: React.ReactNode }) => (
    <div className="bg-white dark:bg-secondary-800 rounded-2xl shadow-sm border border-secondary-100 dark:border-secondary-700 overflow-hidden">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-secondary-100 dark:border-secondary-700">
            <div className="p-2 rounded-lg bg-primary-50 dark:bg-primary-900/20">
                <Icon size={16} className="text-primary-600" />
            </div>
            <h2 className="text-sm font-semibold text-secondary-900 dark:text-white">{title}</h2>
        </div>
        <div className="px-6 py-5">{children}</div>
    </div>
)

const FieldRow = ({ label, error, children }: { label: string; error?: string | null; children: React.ReactNode }) => (
    <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-secondary-700 dark:text-secondary-200">{label}</label>
        {children}
        {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
)

type TFn = (key: string) => string

const validateFullName = (v: string, t: TFn): string | null => {
    const trimmed = v.trim()
    if (!trimmed) return t('profile.validation.nameEmpty')
    if (!/[a-záéíóúüñA-ZÁÉÍÓÚÜÑA-Za-z]/i.test(trimmed)) return t('profile.validation.nameInvalid')
    return null
}

const validateEmail = (v: string, t: TFn): string | null => {
    const trimmed = v.trim()
    if (!trimmed) return t('profile.validation.emailEmpty')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) return t('profile.validation.emailInvalid')
    return null
}

const validateNewPassword = (v: string, t: TFn): string | null => {
    if (v.length < 8) return t('profile.validation.passwordMinLength')
    if (!/[A-Z]/.test(v)) return t('profile.validation.passwordNeedsUppercase')
    if (!/[0-9]/.test(v)) return t('profile.validation.passwordNeedsNumber')
    return null
}

const inputClass = 'w-full px-3 py-2 text-sm border border-secondary-200 dark:border-secondary-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white placeholder:text-secondary-400'
const selectClass = inputClass

const Profile = () => {
    const { profile, isLoading, updateProfile, isUpdatingProfile, profileError, profileSuccess, changePassword, isChangingPassword, passwordError, passwordSuccess, salary, updateSalary, isUpdatingSalary, salaryError, salarySuccess } = useProfile()
    const { t } = useTranslation()

    const [fullName, setFullName] = useState('')
    const [email, setEmail] = useState('')
    const [currency, setCurrency] = useState('COP')
    const [timezone, setTimezone] = useState('America/Bogota')
    const [salaryValue, setSalaryValue] = useState('')

    const [nameError, setNameError] = useState<string | null>(null)
    const [emailError, setEmailError] = useState<string | null>(null)

    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [showCurrent, setShowCurrent] = useState(false)
    const [showNew, setShowNew] = useState(false)
    const [confirmError, setConfirmError] = useState<string | null>(null)
    const [newPasswordError, setNewPasswordError] = useState<string | null>(null)

    useEffect(() => {
        if (!profile) return
        setFullName(profile.full_name)
        setEmail(profile.email)
        setCurrency(profile.default_currency)
        setTimezone(profile.timezone)
    }, [profile])

    useEffect(() => {
        if (salary !== null) setSalaryValue(String(salary))
    }, [salary])

    const handleProfileSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        const nErr = validateFullName(fullName, t)
        const eErr = validateEmail(email, t)
        setNameError(nErr)
        setEmailError(eErr)
        if (nErr || eErr) return
        updateProfile({ full_name: fullName.trim(), email: email.trim(), default_currency: currency, timezone })
    }

    const handleSalarySubmit = (e: React.FormEvent) => {
        e.preventDefault()
        const amount = parseFloat(salaryValue)
        if (!salaryValue || isNaN(amount) || amount <= 0) return
        updateSalary(amount)
    }

    const handlePasswordSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        setConfirmError(null)
        setNewPasswordError(null)
        const pErr = validateNewPassword(newPassword, t)
        setNewPasswordError(pErr)
        if (pErr) return
        if (newPassword !== confirmPassword) {
            setConfirmError(t('profile.validation.passwordsMismatch'))
            return
        }
        changePassword({ currentPassword, newPassword })
    }

    useEffect(() => {
        if (passwordSuccess) {
            setCurrentPassword('')
            setNewPassword('')
            setConfirmPassword('')
        }
    }, [passwordSuccess])

    if (isLoading) {
        return (
            <div className="space-y-4">
                {[1, 2, 3].map(i => (
                    <div key={i} className="bg-white dark:bg-secondary-800 rounded-2xl shadow-sm border border-secondary-100 dark:border-secondary-700 h-40 animate-pulse" />
                ))}
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <UserAvatar size="lg" />
                <div>
                    <h1 className="text-xl font-bold text-secondary-900 dark:text-white">{profile?.full_name}</h1>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400">{profile?.email}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <form onSubmit={handleProfileSubmit}>
                    <SectionCard icon={User} title={t('profile.personalInfo')}>
                        <div className="space-y-4">
                            <FieldRow label={t('profile.fullName')} error={nameError}>
                                <input
                                    className={inputClass}
                                    value={fullName}
                                    onChange={e => { setFullName(e.target.value); setNameError(null) }}
                                    placeholder={t('profile.fullNamePlaceholder')}
                                />
                            </FieldRow>
                            <FieldRow label={t('profile.email')} error={emailError}>
                                <input
                                    className={inputClass}
                                    type="email"
                                    value={email}
                                    onChange={e => { setEmail(e.target.value); setEmailError(null) }}
                                    placeholder={t('profile.emailPlaceholder')}
                                />
                            </FieldRow>

                            <div className="pt-2 flex items-center justify-between">
                                {profileError && <p className="text-xs text-red-500">{profileError}</p>}
                                {profileSuccess && (
                                    <span className="flex items-center gap-1 text-xs text-primary-600 font-medium">
                                        <Check size={13} /> {t('common.saved')}
                                    </span>
                                )}
                                {!profileError && !profileSuccess && <span />}
                                <button
                                    type="submit"
                                    disabled={isUpdatingProfile}
                                    className="px-4 py-2 text-sm font-medium bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    {isUpdatingProfile ? t('common.saving') : t('common.saveChanges')}
                                </button>
                            </div>
                        </div>
                    </SectionCard>
                </form>

                <form onSubmit={handleProfileSubmit}>
                    <SectionCard icon={Settings} title={t('profile.preferences')}>
                        <div className="space-y-4">
                            <FieldRow label={t('profile.currency')}>
                                <select className={selectClass} value={currency} onChange={e => setCurrency(e.target.value)}>
                                    {SUPPORTED_CURRENCIES.map(c => (
                                        <option key={c.value} value={c.value}>{c.label}</option>
                                    ))}
                                </select>
                            </FieldRow>
                            <FieldRow label={t('profile.timezone')}>
                                <select className={selectClass} value={timezone} onChange={e => setTimezone(e.target.value)}>
                                    {SUPPORTED_TIMEZONES.map(tz => (
                                        <option key={tz.value} value={tz.value}>{tz.label}</option>
                                    ))}
                                </select>
                            </FieldRow>

                            <div className="pt-2 flex items-center justify-between">
                                <span />
                                <button
                                    type="submit"
                                    disabled={isUpdatingProfile}
                                    className="px-4 py-2 text-sm font-medium bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    {isUpdatingProfile ? t('common.saving') : t('common.saveChanges')}
                                </button>
                            </div>
                        </div>
                    </SectionCard>
                </form>
            </div>

            <form onSubmit={handleSalarySubmit}>
                <SectionCard icon={DollarSign} title="Información financiera">
                    <div className="space-y-4">
                        <FieldRow label="Salario mensual">
                            <div className="relative">
                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-400 font-medium">$</span>
                                <input
                                    className="w-full pl-8 pr-4 py-2 text-sm border border-secondary-200 dark:border-secondary-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white placeholder:text-secondary-400"
                                    type="number"
                                    min="0"
                                    value={salaryValue}
                                    onChange={e => setSalaryValue(e.target.value)}
                                    placeholder="Ej: 3000000"
                                />
                            </div>
                            <p className="text-xs text-secondary-400 dark:text-secondary-500">
                                Usado para calcular porcentajes del ingreso en presupuestos y análisis.
                            </p>
                        </FieldRow>
                        <div className="pt-1 flex items-center justify-between">
                            <div>
                                {salaryError && <p className="text-xs text-red-500">{salaryError}</p>}
                                {salarySuccess && (
                                    <span className="flex items-center gap-1 text-xs text-primary-600 font-medium">
                                        <Check size={13} /> {t('common.saved')}
                                    </span>
                                )}
                            </div>
                            <button
                                type="submit"
                                disabled={isUpdatingSalary || !salaryValue || parseFloat(salaryValue) <= 0}
                                className="px-4 py-2 text-sm font-medium bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                {isUpdatingSalary ? t('common.saving') : t('common.saveChanges')}
                            </button>
                        </div>
                    </div>
                </SectionCard>
            </form>

            <form onSubmit={handlePasswordSubmit}>
                <SectionCard icon={Lock} title={t('profile.changePassword')}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <FieldRow label={t('profile.currentPassword')}>
                            <div className="relative">
                                <input
                                    className={inputClass}
                                    type={showCurrent ? 'text' : 'password'}
                                    value={currentPassword}
                                    onChange={e => setCurrentPassword(e.target.value)}
                                    placeholder="••••••••"
                                    required
                                    autoComplete="current-password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowCurrent(v => !v)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-400 hover:text-secondary-600"
                                >
                                    {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
                                </button>
                            </div>
                        </FieldRow>
                        <FieldRow label={t('profile.newPassword')} error={newPasswordError}>
                            <div className="relative">
                                <input
                                    className={inputClass}
                                    type={showNew ? 'text' : 'password'}
                                    value={newPassword}
                                    onChange={e => { setNewPassword(e.target.value); setNewPasswordError(null) }}
                                    placeholder={t('profile.newPasswordPlaceholder')}
                                    required
                                    autoComplete="new-password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowNew(v => !v)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-400 hover:text-secondary-600"
                                >
                                    {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
                                </button>
                            </div>
                        </FieldRow>
                        <FieldRow label={t('profile.confirmPassword')}>
                            <input
                                className={inputClass}
                                type="password"
                                value={confirmPassword}
                                onChange={e => { setConfirmPassword(e.target.value); setConfirmError(null) }}
                                placeholder={t('profile.confirmPasswordPlaceholder')}
                                required
                                autoComplete="new-password"
                            />
                        </FieldRow>
                    </div>
                    <div className="pt-4 flex items-center justify-between">
                        <div>
                            {(passwordError || confirmError) && (
                                <p className="text-xs text-red-500">{passwordError ?? confirmError}</p>
                            )}
                            {passwordSuccess && (
                                <span className="flex items-center gap-1 text-xs text-primary-600 font-medium">
                                    <Check size={13} /> {t('profile.passwordUpdated')}
                                </span>
                            )}
                        </div>
                        <button
                            type="submit"
                            disabled={isChangingPassword}
                            className="px-4 py-2 text-sm font-medium bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            {isChangingPassword ? t('profile.changingPassword') : t('profile.changePasswordButton')}
                        </button>
                    </div>
                </SectionCard>
            </form>
        </div>
    )
}

export default Profile
