import { useEffect, useRef, useState } from 'react'
import { Bell, Calendar, PieChart, AlertTriangle, Info, AlertCircle } from 'lucide-react'
import { useNotifications } from '../hooks/useNotifications'
import type { AppNotification } from '../api/notifications.api'

const severityStyles = {
    info:    { bg: 'bg-blue-50',   border: 'border-blue-100',   icon: 'text-blue-400',   dot: 'bg-blue-400' },
    warning: { bg: 'bg-amber-50',  border: 'border-amber-100',  icon: 'text-amber-500',  dot: 'bg-amber-400' },
    danger:  { bg: 'bg-red-50',    border: 'border-red-100',    icon: 'text-red-500',    dot: 'bg-red-500' },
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
                <p className="text-sm font-medium text-secondary-800 truncate">{n.title}</p>
                <p className="text-xs text-secondary-500 mt-0.5">{n.body}</p>
            </div>
            <SeverityIcon severity={n.severity} />
        </div>
    )
}

const NotificationsBell = () => {
    const { notifications, count } = useNotifications()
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
                className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-secondary-200 hover:border-secondary-300 hover:bg-secondary-50 transition-all duration-200"
                title="Notificaciones"
            >
                <Bell size={14} className={count > 0 ? 'text-secondary-700' : 'text-secondary-400'} />
                {count > 0 && (
                    <span className={`absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold text-white flex items-center justify-center ${badgeColor}`}>
                        {count > 9 ? '9+' : count}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-lg border border-secondary-100 z-50 overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-secondary-100">
                        <span className="text-sm font-semibold text-secondary-800">Notificaciones</span>
                        {count > 0 && (
                            <span className="text-xs text-secondary-400">{count} {count === 1 ? 'alerta' : 'alertas'}</span>
                        )}
                    </div>

                    <div className="max-h-80 overflow-y-auto p-3 space-y-2">
                        {notifications.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-8 text-secondary-400 gap-2">
                                <Bell size={24} className="opacity-30" />
                                <p className="text-sm">Sin alertas por ahora</p>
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
