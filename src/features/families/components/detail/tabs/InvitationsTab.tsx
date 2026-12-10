import { useState, useEffect, useRef } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Send, Clock, CheckCircle, XCircle, Mail, Loader2 } from 'lucide-react'

import { sendInvitation } from '../../../api/families.api'
import type { SentInvitation } from '../../../types/families.types'

interface InvitationsTabProps {
    familyId: string
    invitations: SentInvitation[]
    focusInput?: boolean
}

const STATUS_CONFIG = {
    pending:  { label: 'Pendiente', icon: Clock,        color: 'text-secondary-500 bg-secondary-100' },
    accepted: { label: 'Aceptada',  icon: CheckCircle,  color: 'text-primary-600 bg-primary-100' },
    rejected: { label: 'Rechazada', icon: XCircle,      color: 'text-accent-600 bg-accent-100' },
}

const HTTP_ERROR_MESSAGES: Record<number, string> = {
    400: 'Email inválido o no puedes invitarte a ti mismo.',
    403: 'No tienes permiso para invitar miembros.',
    404: 'No se encontró un usuario activo con ese correo.',
    409: 'El usuario ya es miembro o tiene una invitación pendiente.',
}

const parseStatus = (error: unknown): number => {
    const msg = error instanceof Error ? error.message : ''
    const match = msg.match(/HTTP (\d+)/)
    return match ? parseInt(match[1]) : 0
}

const formatAgo = (dateStr: string) => {
    const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000)
    if (diff === 0) return 'Hoy'
    if (diff === 1) return 'Ayer'
    return `Hace ${diff} días`
}

const InvitationsTab = ({ familyId, invitations: initialInvitations, focusInput = false }: InvitationsTabProps) => {
    const [email, setEmail] = useState('')
    const [list, setList] = useState<SentInvitation[]>(initialInvitations)
    const inputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (focusInput) inputRef.current?.focus()
    }, [])

    const { mutate, isPending, error, reset } = useMutation({
        mutationFn: (email: string) => sendInvitation(familyId, email),
        onSuccess: (res) => {
            const inv = res.data
            setList(prev => [{
                email: inv.invited_email,
                status: inv.status,
                sent_at: inv.invited_at,
                responded_at: null,
            }, ...prev])
            setEmail('')
        },
    })

    const handleSend = () => {
        if (!email.trim() || isPending) return
        reset()
        mutate(email.trim())
    }

    const errorStatus = parseStatus(error)
    const errorMsg = HTTP_ERROR_MESSAGES[errorStatus] ?? (error ? 'Ocurrió un error al enviar la invitación.' : null)

    return (
        <div className="space-y-6">
            <div>
                <h4 className="text-sm font-semibold text-secondary-700 dark:text-secondary-200 mb-3">Invitar miembro</h4>
                <div className="flex gap-2">
                    <div className="flex-1 flex items-center gap-2 bg-white dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 rounded-xl px-3 py-2.5 focus-within:border-primary-400 focus-within:ring-2 focus-within:ring-primary-100 transition-all">
                        <Mail size={15} className="text-secondary-400 shrink-0" />
                        <input
                            ref={inputRef}
                            type="email"
                            value={email}
                            onChange={e => { setEmail(e.target.value); if (error) reset() }}
                            onKeyDown={e => e.key === 'Enter' && handleSend()}
                            placeholder="correo@ejemplo.com"
                            className="flex-1 text-sm text-secondary-900 dark:text-white placeholder-secondary-400 outline-none bg-transparent"
                        />
                    </div>
                    <button
                        onClick={handleSend}
                        disabled={!email.trim() || isPending}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-500 hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
                    >
                        {isPending ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
                        Enviar
                    </button>
                </div>
                {errorMsg && (
                    <p className="mt-2 text-xs text-accent-600">{errorMsg}</p>
                )}
            </div>

            <div>
                <h4 className="text-sm font-semibold text-secondary-700 dark:text-secondary-200 mb-3">Invitaciones enviadas</h4>
                {list.length === 0 ? (
                    <p className="text-sm text-secondary-400 text-center py-8">No hay invitaciones enviadas aún.</p>
                ) : (
                    <div className="space-y-2">
                        {list.map((inv, i) => {
                            const cfg = STATUS_CONFIG[inv.status]
                            const StatusIcon = cfg.icon
                            return (
                                <div key={i} className="flex items-center gap-3 bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 px-4 py-3">
                                    <div className="w-8 h-8 rounded-full bg-secondary-100 dark:bg-secondary-700 flex items-center justify-center shrink-0">
                                        <Mail size={14} className="text-secondary-400" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-secondary-900 dark:text-white truncate">{inv.email}</p>
                                        <p className="text-xs text-secondary-400 mt-0.5">{formatAgo(inv.sent_at)}</p>
                                    </div>
                                    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full shrink-0 ${cfg.color}`}>
                                        <StatusIcon size={11} />
                                        {cfg.label}
                                    </span>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}

export default InvitationsTab
