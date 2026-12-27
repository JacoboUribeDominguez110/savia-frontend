import { useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { DollarSign, TrendingUp, ArrowLeftRight, Receipt, Sparkles, Check, Moon, Sun, CalendarDays, Shield, Bell } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'

import { useQuery } from '@tanstack/react-query'
import { AccountDrawer, UserAvatar } from '../../account'
import { getDrawerUserInfo } from '../../account/api/account.api'
import NotificationsBell from '../../../features/notifications/components/NotificationsBell'
import { useTheme } from '../../../features/settings/context/ThemeContext'
import webServices from '../../../utils/webservices'
import type { RootState } from '../../../store'

const NavItem = ({ to, icon: Icon, label }: { to: string; icon: LucideIcon; label: string }) => (
    <NavLink to={to} className="relative flex items-center gap-2 px-3 sm:px-5 py-3 text-sm font-medium transition-colors duration-200 group">
        {({ isActive }) => (
            <>
                <Icon
                    size={15}
                    className={isActive ? 'text-primary-600' : 'text-secondary-500 dark:text-secondary-400 group-hover:text-secondary-600 dark:group-hover:text-secondary-300'}
                />
                <span className={`hidden sm:block ${isActive ? 'text-primary-600' : 'text-secondary-500 dark:text-secondary-400 group-hover:text-secondary-800 dark:group-hover:text-secondary-200'}`}>
                    {label}
                </span>
                {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary-400 to-accent-500 rounded-full" />
                )}
            </>
        )}
    </NavLink>
)

const Header = () => {
    const [isDrawerOpen, setIsDrawerOpen] = useState(false)
    const [copyState, setCopyState] = useState<'idle' | 'loading' | 'copied'>('idle')
    const { theme, toggleTheme } = useTheme()
    const { t } = useTranslation()
    const isAdmin = useSelector((state: RootState) => state.auth.user?.is_admin ?? false)

    const handleCopySnapshot = async () => {
        if (copyState !== 'idle') return
        setCopyState('loading')
        try {
            const res = await webServices.GetData<{ success: boolean; data: { markdown: string } }>({ endpoint: '/api/ai/snapshot' })
            if (res.success) {
                await navigator.clipboard.writeText(res.data.markdown)
                setCopyState('copied')
                setTimeout(() => setCopyState('idle'), 2500)
            }
        } catch {
            setCopyState('idle')
        }
    }

    const { data } = useQuery({
        queryKey: ['user-profile'],
        queryFn: () => getDrawerUserInfo().then(res => res.data),
        staleTime: 5 * 60 * 1000,
    })
    const profile = data?.user ?? null

    return (
        <>
            <header className="sticky top-0 z-50 bg-white dark:bg-secondary-900 shadow-sm dark:shadow-secondary-900 border-b border-transparent dark:border-secondary-700 pt-[env(safe-area-inset-top)]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-12">
                        <div className="flex items-center space-x-2">
                            <div className="p-1.5 rounded-full bg-gradient-to-br from-primary-400 to-accent-500">
                                <DollarSign size={16} className="text-white" />
                            </div>
                            <h1 className="text-secondary-900 dark:text-white text-base font-bold tracking-tight">
                                Finanzas{' '}
                                <span className="text-primary-600">Personales</span>
                            </h1>
                        </div>
                        <div className="flex items-center gap-2">
                        <NotificationsBell />
                        <button
                            onClick={toggleTheme}
                            className="flex items-center justify-center w-8 h-8 rounded-full border border-secondary-200 dark:border-secondary-700 hover:border-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-all duration-200"
                            title={theme === 'dark' ? t('header.toggleLight') : t('header.toggleDark')}
                        >
                            {theme === 'dark'
                                ? <Sun size={14} className="text-amber-400" />
                                : <Moon size={14} className="text-secondary-500" />
                            }
                        </button>
                        <button
                            onClick={handleCopySnapshot}
                            disabled={copyState === 'loading'}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-secondary-200 dark:border-secondary-700 hover:border-violet-300 hover:bg-violet-50 dark:hover:bg-secondary-700 transition-all duration-200 disabled:opacity-60"
                            title={t('header.copyAiSummary')}
                        >
                            {copyState === 'copied'
                                ? <Check size={14} className="text-green-600" />
                                : <Sparkles size={14} className={copyState === 'loading' ? 'text-violet-400 animate-pulse' : 'text-violet-500'} />
                            }
                            <span className="text-xs font-medium hidden sm:block" style={{ color: copyState === 'copied' ? '#16a34a' : '#7c3aed' }}>
                                {copyState === 'copied' ? t('header.aiSummaryCopied') : copyState === 'loading' ? t('header.aiSummaryCopying') : t('header.aiSummary')}
                            </span>
                        </button>
                        <button
                            onClick={() => setIsDrawerOpen(true)}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-secondary-200 dark:border-secondary-700 hover:border-primary-300 hover:bg-primary-50 dark:hover:bg-secondary-700 transition-all duration-200"
                            title={t('header.myAccount')}
                        >
                            <span className="text-secondary-700 dark:text-secondary-200 text-sm font-medium hidden sm:block">
                                {profile?.full_name.split(' ')[0] ?? ''}
                            </span>
                            <UserAvatar size="sm" showIndicator />
                        </button>
                        </div>
                    </div>
                </div>
                <div className="border-t border-secondary-100 dark:border-secondary-700">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex">
                            <NavItem to="/dashboard" icon={TrendingUp} label={t('nav.dashboard')} />
                            <NavItem to="/expenses" icon={Receipt} label={t('nav.expenses')} />
                            <NavItem to="/transactions" icon={ArrowLeftRight} label={t('nav.transactions')} />
                            <NavItem to="/history" icon={CalendarDays} label={t('nav.history')} />
                            <NavItem to="/reminders" icon={Bell} label="Recordatorios" />
                            {isAdmin && <NavItem to="/admin" icon={Shield} label="Admin" />}
                        </div>
                    </div>
                </div>
            </header>

            <AccountDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
        </>
    )
}

export default Header
