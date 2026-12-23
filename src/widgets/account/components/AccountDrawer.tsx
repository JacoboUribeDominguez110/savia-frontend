import { createPortal } from 'react-dom'
import { X, TrendingUp, TrendingDown, ChevronRight, LogOut, Users, Plus, Crown, Bell, Calendar, PieChart, AlertCircle, AlertTriangle, Info, ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { useAccountDrawer } from '../hooks/useAccountDrawer'
import { ACCOUNT } from '../data/account.data'
import { useUserPreferences } from '../../../features/profile/context/UserPreferencesContext'
import { useNotifications } from '../../../features/notifications/hooks/useNotifications'
import type { AccountDrawerProps } from '../types/account.types'
import type { AppNotification } from '../../../features/notifications/api/notifications.api'
import UserAvatar from './UserAvatar'
import { useState } from 'react'

const severityStyles = {
    info:    { bg: 'bg-blue-50 dark:bg-blue-900/20',  border: 'border-blue-100 dark:border-blue-800',  icon: 'text-blue-400',  dot: 'bg-blue-400' },
    warning: { bg: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-100 dark:border-amber-800', icon: 'text-amber-500 dark:text-amber-400', dot: 'bg-amber-400' },
    danger:  { bg: 'bg-red-50 dark:bg-red-900/20',   border: 'border-red-100 dark:border-red-800',   icon: 'text-red-500 dark:text-red-400',   dot: 'bg-red-500' },
}

const SeverityIcon = ({ severity }: { severity: AppNotification['severity'] }) => {
    const cls = `${severityStyles[severity].icon} shrink-0`
    if (severity === 'danger') return <AlertCircle size={15} className={cls} />
    if (severity === 'warning') return <AlertTriangle size={15} className={cls} />
    return <Info size={15} className={cls} />
}

const NotificationItem = ({ n }: { n: AppNotification }) => {
    const s = severityStyles[n.severity]
    return (
        <div className={`flex items-start gap-3 p-3 rounded-xl border ${s.bg} ${s.border}`}>
            <div className="mt-0.5">
                {n.type === 'upcoming_expense'
                    ? <Calendar size={15} className={s.icon} />
                    : <PieChart size={15} className={s.icon} />
                }
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-secondary-800 dark:text-secondary-100 truncate">{n.title}</p>
                <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">{n.body}</p>
            </div>
            <SeverityIcon severity={n.severity} />
        </div>
    )
}

const AccountDrawer = ({ isOpen, onClose }: AccountDrawerProps) => {
    const { user, financialSummary, families, logout, menuItems, goToCreateFamily, navigate } = useAccountDrawer({ isOpen, onClose })
    const { notifications, count } = useNotifications()
    const { formatCurrency } = useUserPreferences()
    const { t } = useTranslation()
    const [showNotifications, setShowNotifications] = useState(false)

    const displayName = user?.full_name ?? ACCOUNT.name
    const displayEmail = user?.email ?? ACCOUNT.email

    const hasDanger = notifications.some(n => n.severity === 'danger')
    const badgeColor = hasDanger ? 'bg-red-500' : 'bg-amber-400'

    const resolvedMenuItems = menuItems.map(item =>
        item.labelKey === 'account.notifications'
            ? { ...item, badge: count > 0 ? count : undefined, onClick: () => setShowNotifications(true) }
            : item
    )

    const drawer = createPortal(
        <>
            <div
                onClick={onClose}
                className={`fixed inset-0 bg-black/40 z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            />

            <div
                className={`fixed top-0 right-0 h-full w-80 bg-white dark:bg-secondary-900 z-50 shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
            >
                <div className="bg-secondary-900 px-5 pt-5 pb-6">
                    <div className="flex items-center justify-between mb-5">
                        {showNotifications ? (
                            <button
                                onClick={() => setShowNotifications(false)}
                                className="flex items-center gap-1.5 text-secondary-400 hover:text-white transition-colors text-xs font-medium"
                            >
                                <ArrowLeft size={14} />
                                {t('common.back')}
                            </button>
                        ) : (
                            <span className="text-secondary-400 text-xs font-semibold uppercase tracking-widest">{t('header.myAccount')}</span>
                        )}
                        <button
                            onClick={onClose}
                            className="p-1.5 rounded-lg text-secondary-500 hover:text-white hover:bg-white/10 transition-colors"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {showNotifications ? (
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-white/10">
                                <Bell size={16} className="text-white" />
                            </div>
                            <div>
                                <p className="text-white font-semibold text-base leading-tight">{t('notifications.title')}</p>
                                <p className="text-secondary-400 text-xs mt-0.5">
                                    {count > 0 ? t('notifications.alert', { count }) : t('notifications.empty')}
                                </p>
                            </div>
                            {count > 0 && (
                                <span className={`ml-auto text-xs font-bold px-2 py-0.5 rounded-full text-white ${badgeColor}`}>
                                    {count}
                                </span>
                            )}
                        </div>
                    ) : (
                        <div className="flex items-center gap-4">
                            <UserAvatar size="lg" />
                            <div className="min-w-0">
                                <p className="text-white font-semibold text-base leading-tight">{displayName}</p>
                                <p className="text-secondary-400 text-xs mt-0.5 truncate">{displayEmail}</p>
                            </div>
                        </div>
                    )}
                </div>

                {showNotifications ? (
                    <div className="flex-1 overflow-y-auto p-4 space-y-2">
                        {notifications.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-secondary-400 gap-3">
                                <Bell size={28} className="opacity-30" />
                                <p className="text-sm">{t('notifications.empty')}</p>
                            </div>
                        ) : (
                            notifications.map(n => <NotificationItem key={n.id} n={n} />)
                        )}
                    </div>
                ) : (
                    <div className="flex-1 overflow-y-auto">
                        <div className="px-5 py-4 border-b border-secondary-100 dark:border-secondary-700">
                            <div className="flex items-center justify-between mb-3">
                                <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">Familia</p>
                                <button onClick={goToCreateFamily} className="flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700 transition-colors px-2 py-1 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20">
                                    <Plus size={12} />
                                    Crear familia
                                </button>
                            </div>
                            {families.length > 0 ? (
                                <div className="space-y-1">
                                    {families.slice(0, 3).map(f => (
                                        <button
                                            key={f.id}
                                            onClick={() => { navigate(`/families/${f.id}`); onClose() }}
                                            className="w-full flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors group text-left"
                                        >
                                            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center shrink-0">
                                                <Users size={13} className="text-white" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-medium text-secondary-900 dark:text-white truncate">{f.name}</p>
                                                <p className="text-[10px] text-secondary-400 dark:text-secondary-500">{f.total_members} miembros</p>
                                            </div>
                                            {f.role === 'admin' && <Crown size={11} className="text-accent-400 shrink-0" />}
                                            <ChevronRight size={13} className="text-secondary-300 dark:text-secondary-600 group-hover:text-secondary-500 dark:group-hover:text-secondary-400 shrink-0 transition-colors" />
                                        </button>
                                    ))}
                                    <button
                                        onClick={() => { navigate('/families'); onClose() }}
                                        className="w-full text-xs text-primary-600 hover:text-primary-700 font-medium py-1.5 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-xl transition-colors"
                                    >
                                        Ver más familias
                                    </button>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-2 py-3 text-center">
                                    <div className="p-2.5 rounded-full bg-secondary-100 dark:bg-secondary-800">
                                        <Users size={18} className="text-secondary-400 dark:text-secondary-500" />
                                    </div>
                                    <p className="text-xs text-secondary-500 dark:text-secondary-400 leading-snug">
                                        No perteneces a ninguna familia aún.<br />
                                        <span onClick={goToCreateFamily} className="text-primary-600 font-medium cursor-pointer hover:underline">Crea una</span> o pide que te inviten.
                                    </p>
                                </div>
                            )}
                        </div>

                        {financialSummary && (
                            <div className="px-5 py-4 border-b border-secondary-100 dark:border-secondary-700">
                                <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide mb-3">
                                    Resumen del mes
                                </p>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="p-1.5 rounded-lg bg-primary-100 dark:bg-primary-900/30">
                                                <TrendingUp size={14} className="text-primary-600 dark:text-primary-400" />
                                            </div>
                                            <span className="text-sm text-secondary-600 dark:text-secondary-300">Ingresos</span>
                                        </div>
                                        <span className="text-sm font-semibold text-primary-600 dark:text-primary-400">{formatCurrency(financialSummary.income)}</span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="p-1.5 rounded-lg bg-accent-100 dark:bg-accent-900/30">
                                                <TrendingDown size={14} className="text-accent-600 dark:text-accent-400" />
                                            </div>
                                            <span className="text-sm text-secondary-600 dark:text-secondary-300">Gastos</span>
                                        </div>
                                        <span className="text-sm font-semibold text-accent-600 dark:text-accent-400">{formatCurrency(financialSummary.expenses)}</span>
                                    </div>

                                    <div className="pt-1">
                                        <div className="flex items-center justify-between mb-1.5">
                                            <span className="text-xs text-secondary-500 dark:text-secondary-400">Tasa de ahorro</span>
                                            <span className="text-xs font-semibold text-primary-600 dark:text-primary-400">{Math.round(financialSummary.savings_rate)}%</span>
                                        </div>
                                        <div className="w-full bg-secondary-100 dark:bg-secondary-700 rounded-full h-1.5">
                                            <div
                                                className="bg-primary-500 h-1.5 rounded-full transition-all duration-500"
                                                style={{ width: `${Math.min(financialSummary.savings_rate, 100)}%` }}
                                            />
                                        </div>
                                        <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1">
                                            {formatCurrency(financialSummary.available)} disponibles
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="px-3 py-3">
                            <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide px-2 mb-2">
                                Opciones
                            </p>
                            <div className="space-y-0.5">
                                {resolvedMenuItems.map(({ icon: Icon, labelKey, descriptionKey, badge, onClick }) => (
                                    <button
                                        key={labelKey}
                                        onClick={onClick}
                                        className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors group text-left"
                                    >
                                        <div className="p-2 rounded-lg bg-secondary-100 dark:bg-secondary-800 group-hover:bg-secondary-200 dark:group-hover:bg-secondary-700 transition-colors shrink-0">
                                            <Icon size={16} className="text-secondary-600 dark:text-secondary-400" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-secondary-900 dark:text-white">{t(labelKey)}</p>
                                            <p className="text-xs text-secondary-500 dark:text-secondary-400 truncate">{t(descriptionKey)}</p>
                                        </div>
                                        {badge ? (
                                            <span className={`shrink-0 text-xs font-bold px-1.5 py-0.5 rounded-full text-white ${labelKey === 'account.notifications' ? badgeColor : 'bg-accent-500'}`}>
                                                {badge}
                                            </span>
                                        ) : (
                                            <ChevronRight size={15} className="text-secondary-300 dark:text-secondary-600 group-hover:text-secondary-500 dark:group-hover:text-secondary-400 shrink-0 transition-colors" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                <div className="px-5 py-4 border-t border-secondary-100 dark:border-secondary-700">
                    <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-secondary-600 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors group">
                        <div className="p-2 rounded-lg bg-secondary-100 dark:bg-secondary-800 group-hover:bg-secondary-200 dark:group-hover:bg-secondary-700 transition-colors">
                            <LogOut size={15} className="text-secondary-500 dark:text-secondary-400" />
                        </div>
                        <span className="text-sm font-medium">Cerrar sesión</span>
                    </button>
                </div>
            </div>
        </>,
        document.body
    )

    return drawer
}

export default AccountDrawer
