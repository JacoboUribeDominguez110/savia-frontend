import { useState, useEffect } from 'react'
import { User, Lock, Settings, Check, Eye, EyeOff } from 'lucide-react'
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

const validateFullName = (v: string): string | null => {
    const t = v.trim()
    if (!t) return 'El nombre no puede estar vacío'
    if (!/[a-záéíóúüñA-ZÁÉÍÓÚÜÑA-Za-z]/i.test(t)) return 'El nombre debe contener al menos una letra'
    return null
}

const validateEmail = (v: string): string | null => {
    const t = v.trim()
    if (!t) return 'El correo no puede estar vacío'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t)) return 'Ingresa un correo válido'
    return null
}

const validateNewPassword = (v: string): string | null => {
    if (v.length < 8) return 'Mínimo 8 caracteres'
    if (!/[A-Z]/.test(v)) return 'Debe contener al menos una mayúscula'
    if (!/[0-9]/.test(v)) return 'Debe contener al menos un número'
    return null
}

const inputClass = 'w-full px-3 py-2 text-sm border border-secondary-200 dark:border-secondary-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white placeholder:text-secondary-400'
const selectClass = inputClass

const Profile = () => {
    const { profile, isLoading, updateProfile, isUpdatingProfile, profileError, profileSuccess, changePassword, isChangingPassword, passwordError, passwordSuccess } = useProfile()

    const [fullName, setFullName] = useState('')
    const [email, setEmail] = useState('')
    const [currency, setCurrency] = useState('COP')
    const [timezone, setTimezone] = useState('America/Bogota')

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

    const handleProfileSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        const nErr = validateFullName(fullName)
        const eErr = validateEmail(email)
        setNameError(nErr)
        setEmailError(eErr)
        if (nErr || eErr) return
        updateProfile({ full_name: fullName.trim(), email: email.trim(), default_currency: currency, timezone })
    }

    const handlePasswordSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        setConfirmError(null)
        setNewPasswordError(null)
        const pErr = validateNewPassword(newPassword)
        setNewPasswordError(pErr)
        if (pErr) return
        if (newPassword !== confirmPassword) {
            setConfirmError('Las contraseñas nuevas no coinciden')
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
                    <SectionCard icon={User} title="Información personal">
                        <div className="space-y-4">
                            <FieldRow label="Nombre completo" error={nameError}>
                                <input
                                    className={inputClass}
                                    value={fullName}
                                    onChange={e => { setFullName(e.target.value); setNameError(null) }}
                                    placeholder="Tu nombre"
                                />
                            </FieldRow>
                            <FieldRow label="Correo electrónico" error={emailError}>
                                <input
                                    className={inputClass}
                                    type="email"
                                    value={email}
                                    onChange={e => { setEmail(e.target.value); setEmailError(null) }}
                                    placeholder="tu@email.com"
                                />
                            </FieldRow>

                            <div className="pt-2 flex items-center justify-between">
                                {profileError && <p className="text-xs text-red-500">{profileError}</p>}
                                {profileSuccess && (
                                    <span className="flex items-center gap-1 text-xs text-primary-600 font-medium">
                                        <Check size={13} /> Guardado
                                    </span>
                                )}
                                {!profileError && !profileSuccess && <span />}
                                <button
                                    type="submit"
                                    disabled={isUpdatingProfile}
                                    className="px-4 py-2 text-sm font-medium bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    {isUpdatingProfile ? 'Guardando…' : 'Guardar cambios'}
                                </button>
                            </div>
                        </div>
                    </SectionCard>
                </form>

                <form onSubmit={handleProfileSubmit}>
                    <SectionCard icon={Settings} title="Preferencias">
                        <div className="space-y-4">
                            <FieldRow label="Moneda">
                                <select className={selectClass} value={currency} onChange={e => setCurrency(e.target.value)}>
                                    {SUPPORTED_CURRENCIES.map(c => (
                                        <option key={c.value} value={c.value}>{c.label}</option>
                                    ))}
                                </select>
                            </FieldRow>
                            <FieldRow label="Zona horaria">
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
                                    {isUpdatingProfile ? 'Guardando…' : 'Guardar cambios'}
                                </button>
                            </div>
                        </div>
                    </SectionCard>
                </form>
            </div>

            <form onSubmit={handlePasswordSubmit}>
                <SectionCard icon={Lock} title="Cambiar contraseña">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <FieldRow label="Contraseña actual">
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
                        <FieldRow label="Nueva contraseña" error={newPasswordError}>
                            <div className="relative">
                                <input
                                    className={inputClass}
                                    type={showNew ? 'text' : 'password'}
                                    value={newPassword}
                                    onChange={e => { setNewPassword(e.target.value); setNewPasswordError(null) }}
                                    placeholder="Mínimo 8 caracteres, una mayúscula y un número"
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
                        <FieldRow label="Confirmar contraseña">
                            <input
                                className={inputClass}
                                type="password"
                                value={confirmPassword}
                                onChange={e => { setConfirmPassword(e.target.value); setConfirmError(null) }}
                                placeholder="Repite la nueva contraseña"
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
                                    <Check size={13} /> Contraseña actualizada
                                </span>
                            )}
                        </div>
                        <button
                            type="submit"
                            disabled={isChangingPassword}
                            className="px-4 py-2 text-sm font-medium bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            {isChangingPassword ? 'Cambiando…' : 'Cambiar contraseña'}
                        </button>
                    </div>
                </SectionCard>
            </form>
        </div>
    )
}

export default Profile
