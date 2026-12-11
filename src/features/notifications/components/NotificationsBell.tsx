import { useEffect, useRef, useState } from 'react'
import { Bell, Calendar, PieChart, AlertTriangle, Info, AlertCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNotifications } from '../hooks/useNotifications'
import type { AppNotification } from '../api/notifications.api'

const severityStyles = {
    info:    { bg: 'bg-blue-50 dark:bg-blue-900/20',   border: 'border-blue-100 dark:border-blue-800',   icon: 'text-blue-400',   dot: 'bg-blue-400' },
    warning: { bg: 'bg-amber-50 dark:bg-amber-900/20',  border: 'border-amber-100 dark:border-amber-800',  icon: 'text-amber-500 dark:text-amber-400',  dot: 'bg-amber-400' },
    danger:  { bg: 'bg-red-50 dark:bg-red-900/20',    border: 'border-red-100 dark:border-red-800',    icon: 'text-red-500 dark:text-red-400',    dot: 'bg-red-500' },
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
                <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200 truncate">{n.title}</p>
                <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">{n.body}</p>
            </div>
            <SeverityIcon severity={n.severity} />
        </div>
    )
}

const NotificationsBell = () => {
    const { notifications, count } = useNotifications()
    const { t } = useTranslation()
    const [open, setOpen] = useState(false)
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false)
            }
        }
        if (open) document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [open])

    const hasDanger = notifications.some(n => n.severity === 'danger')
    const badgeColor = hasDanger ? 'bg-red-500' : 'bg-amber-400'

    return (
        <div ref={ref} className="relative">
            <button
                onClick={() => setOpen(v => !v)}
                className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-secondary-200 dark:border-secondary-700 hover:border-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-all duration-200"
                title={t('notifications.title')}
            >
                <Bell size={14} className={count > 0 ? 'text-secondary-700' : 'text-secondary-400'} />
                {count > 0 && (
                    <span className={`absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold text-white flex items-center justify-center ${badgeColor}`}>
                        {count > 9 ? '9+' : count}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-secondary-800 rounded-2xl shadow-lg border border-secondary-100 dark:border-secondary-700 z-50 overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-secondary-100 dark:border-secondary-700">
                        <span className="text-sm font-semibold text-secondary-800 dark:text-white">{t('notifications.title')}</span>
                        {count > 0 && (
                            <span className="text-xs text-secondary-400 dark:text-secondary-500">{t('notifications.alert', { count })}</span>
                        )}
                    </div>

                    <div className="max-h-80 overflow-y-auto p-3 space-y-2">
                        {notifications.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-8 text-secondary-400 dark:text-secondary-500 gap-2">
                                <Bell size={24} className="opacity-30" />
                                <p className="text-sm">{t('notifications.empty')}</p>
                            </div>
                        ) : (
                            notifications.map(n => <NotificationItem key={n.id} n={n} />)
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}

export default NotificationsBell
