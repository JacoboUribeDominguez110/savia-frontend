import { useState, useEffect } from 'react'
import { Sun, Moon, Globe, Check, Loader2, Languages, Tag, ArrowRightLeft, Lightbulb } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { useTheme } from '../context/ThemeContext'
import { useProfile } from '../../profile/hooks/useProfile'
import { SUPPORTED_CURRENCIES, SUPPORTED_TIMEZONES } from '../../profile/types/profile.types'
import CategoryManager from '../../categories/components/CategoryManager'
import CategorizationRulesManager from './CategorizationRulesManager'
import IdeaCategoriesManager from './IdeaCategoriesManager'

const SUPPORTED_LANGUAGES = [
  { value: 'es', label: 'Español', flag: '🇨🇴' },
  { value: 'en', label: 'English', flag: '🇺🇸' },
] as const

const selectClass = 'w-full px-3 py-2 text-sm border border-secondary-200 dark:border-secondary-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white'

const SectionCard = ({ icon: Icon, title, description, children }: {
    icon: typeof Sun
    title: string
    description: string
    children: React.ReactNode
}) => (
    <div className="bg-white dark:bg-secondary-800 rounded-2xl shadow-sm border border-secondary-100 dark:border-secondary-700 overflow-hidden">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-secondary-100 dark:border-secondary-700">
            <div className="p-2 rounded-lg bg-primary-50 dark:bg-primary-900/20">
                <Icon size={16} className="text-primary-600" />
            </div>
            <div>
                <h2 className="text-sm font-semibold text-secondary-900 dark:text-white">{title}</h2>
                <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">{description}</p>
            </div>
        </div>
        <div className="px-6 py-5">{children}</div>
    </div>
)

const ThemeCard = ({ active, label, icon: Icon, onClick, preview }: {
    active: boolean
    label: string
    icon: typeof Sun
    onClick: () => void
    preview: React.ReactNode
}) => (
    <button
        onClick={onClick}
        className={`flex-1 flex flex-col rounded-xl border-2 overflow-hidden transition-all ${
            active
                ? 'border-primary-500 shadow-md shadow-primary-100 dark:shadow-primary-900/30'
                : 'border-secondary-200 dark:border-secondary-600 hover:border-secondary-300 dark:hover:border-secondary-500'
        }`}
    >
        <div className="relative h-24 w-full">
            {preview}
            {active && (
                <div className="absolute top-2 right-2 w-5 h-5 bg-primary-500 rounded-full flex items-center justify-center">
                    <Check size={11} className="text-white" strokeWidth={3} />
                </div>
            )}
        </div>
        <div className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium ${
            active ? 'text-primary-600 bg-primary-50 dark:bg-primary-900/20' : 'text-secondary-600 dark:text-secondary-300 bg-secondary-50 dark:bg-secondary-700'
        }`}>
            <Icon size={13} />
            {label}
        </div>
    </button>
)

const LightPreview = () => (
    <div className="w-full h-full bg-gradient-to-br from-secondary-50 to-primary-50 p-2.5 flex flex-col gap-1.5">
        <div className="h-3 bg-white rounded shadow-sm w-full flex items-center px-1.5 gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-primary-400" />
            <div className="h-1 bg-secondary-200 rounded w-10" />
        </div>
        <div className="flex gap-1.5 flex-1">
            <div className="flex flex-col gap-1 flex-1">
                <div className="bg-white rounded shadow-sm h-full p-1.5">
                    <div className="h-1 bg-secondary-100 rounded w-8 mb-1" />
                    <div className="h-2 bg-primary-400 rounded w-12" />
                </div>
            </div>
            <div className="flex flex-col gap-1 flex-1">
                <div className="bg-white rounded shadow-sm h-full p-1.5">
                    <div className="h-1 bg-secondary-100 rounded w-6 mb-1" />
                    <div className="h-2 bg-accent-400 rounded w-10" />
                </div>
            </div>
        </div>
    </div>
)

const DarkPreview = () => (
    <div className="w-full h-full bg-gradient-to-br from-secondary-900 to-secondary-800 p-2.5 flex flex-col gap-1.5">
        <div className="h-3 bg-secondary-800 rounded shadow-sm w-full flex items-center px-1.5 gap-1 border border-secondary-700">
            <div className="w-1.5 h-1.5 rounded-full bg-primary-400" />
            <div className="h-1 bg-secondary-600 rounded w-10" />
        </div>
        <div className="flex gap-1.5 flex-1">
            <div className="flex flex-col gap-1 flex-1">
                <div className="bg-secondary-800 rounded shadow-sm h-full p-1.5 border border-secondary-700">
                    <div className="h-1 bg-secondary-600 rounded w-8 mb-1" />
                    <div className="h-2 bg-primary-500 rounded w-12" />
                </div>
            </div>
            <div className="flex flex-col gap-1 flex-1">
                <div className="bg-secondary-800 rounded shadow-sm h-full p-1.5 border border-secondary-700">
                    <div className="h-1 bg-secondary-600 rounded w-6 mb-1" />
                    <div className="h-2 bg-accent-500 rounded w-10" />
                </div>
            </div>
        </div>
    </div>
)

const Settings = () => {
    const { theme, setTheme } = useTheme()
    const { t, i18n } = useTranslation()
    const { profile, isLoading, updateProfile, isUpdatingProfile, profileError, profileSuccess } = useProfile()

    const [currency, setCurrency] = useState('COP')
    const [timezone, setTimezone] = useState('America/Bogota')
    const [isDirty, setIsDirty] = useState(false)

    useEffect(() => {
        if (profile) {
            setCurrency(profile.default_currency)
            setTimezone(profile.timezone)
        }
    }, [profile])

    const handleCurrencyChange = (val: string) => {
        setCurrency(val)
        setIsDirty(true)
    }

    const handleTimezoneChange = (val: string) => {
        setTimezone(val)
        setIsDirty(true)
    }

    const handleSave = () => {
        if (!profile) return
        updateProfile({
            full_name: profile.full_name,
            email: profile.email,
            default_currency: currency,
            timezone,
        })
        setIsDirty(false)
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">{t('settings.title')}</h1>
                <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-0.5">
                    {t('settings.subtitle')}
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Apariencia */}
                <SectionCard icon={Sun} title={t('settings.appearance')} description={t('settings.appearanceDescription')}>
                    <div className="flex gap-4">
                        <ThemeCard
                            active={theme === 'light'}
                            label={t('settings.lightTheme')}
                            icon={Sun}
                            onClick={() => setTheme('light')}
                            preview={<LightPreview />}
                        />
                        <ThemeCard
                            active={theme === 'dark'}
                            label={t('settings.darkTheme')}
                            icon={Moon}
                            onClick={() => setTheme('dark')}
                            preview={<DarkPreview />}
                        />
                    </div>
                </SectionCard>

                {/* Preferencias regionales */}
                <SectionCard icon={Globe} title={t('settings.regionalPreferences')} description={t('settings.regionalDescription')}>
                    {isLoading ? (
                        <div className="flex items-center justify-center py-6">
                            <Loader2 size={20} className="animate-spin text-secondary-400" />
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-200 mb-1.5">
                                    {t('settings.currency')}
                                </label>
                                <select value={currency} onChange={e => handleCurrencyChange(e.target.value)} className={selectClass}>
                                    {SUPPORTED_CURRENCIES.map(c => (
                                        <option key={c.value} value={c.value}>{c.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-200 mb-1.5">
                                    {t('settings.timezone')}
                                </label>
                                <select value={timezone} onChange={e => handleTimezoneChange(e.target.value)} className={selectClass}>
                                    {SUPPORTED_TIMEZONES.map(tz => (
                                        <option key={tz.value} value={tz.value}>{tz.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="pt-1 flex items-center justify-between">
                                <div>
                                    {profileError && <p className="text-xs text-red-500">{profileError}</p>}
                                    {profileSuccess && !isUpdatingProfile && (
                                        <span className="flex items-center gap-1 text-xs text-primary-600 dark:text-primary-400 font-medium">
                                            <Check size={13} /> {t('common.saved')}
                                        </span>
                                    )}
                                </div>
                                <button
                                    onClick={handleSave}
                                    disabled={isUpdatingProfile || (!isDirty && !profileError)}
                                    className="px-4 py-2 text-sm font-medium bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    {isUpdatingProfile ? t('settings.saving') : t('settings.saveChanges')}
                                </button>
                            </div>
                        </div>
                    )}
                </SectionCard>
            </div>

            {/* Categorías */}
            <SectionCard icon={Tag} title="Categorías" description="Crea, renombra, cambia el color y reordena tus categorías de presupuesto">
                <CategoryManager />
            </SectionCard>

            {/* Categorías de ideas */}
            <SectionCard icon={Lightbulb} title="Categorías de ideas" description="Gestiona las categorías para organizar tus ideas en Objetivos">
                <IdeaCategoriesManager />
            </SectionCard>

            {/* Reglas de import */}
            <SectionCard icon={ArrowRightLeft} title="Reglas de importación" description="Asociaciones automáticas entre palabras clave y presupuestos al importar extractos">
                <CategorizationRulesManager />
            </SectionCard>

            {/* Idioma */}
            <SectionCard icon={Languages} title={t('settings.language')} description={t('settings.languageDescription')}>
                <div className="flex gap-3">
                    {SUPPORTED_LANGUAGES.map(lang => {
                        const active = i18n.language === lang.value
                        return (
                            <button
                                key={lang.value}
                                onClick={() => {
                                    i18n.changeLanguage(lang.value)
                                    localStorage.setItem('savia-lang', lang.value)
                                }}
                                className={`flex items-center gap-2.5 flex-1 px-4 py-3 rounded-xl border-2 transition-all text-left ${
                                    active
                                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                                        : 'border-secondary-200 dark:border-secondary-600 hover:border-secondary-300 dark:hover:border-secondary-500'
                                }`}
                            >
                                <span className="text-xl">{lang.flag}</span>
                                <div className="flex-1">
                                    <p className={`text-sm font-medium ${active ? 'text-primary-700 dark:text-primary-400' : 'text-secondary-900 dark:text-white'}`}>
                                        {lang.label}
                                    </p>
                                </div>
                                {active && <Check size={15} className="text-primary-500 shrink-0" />}
                            </button>
                        )
                    })}
                </div>
            </SectionCard>
        </div>
    )
}

export default Settings
