import { useState } from 'react'
import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Users, MessageSquare, Shield, ToggleLeft, ToggleRight, Plus, Copy, Check, X, Loader2 } from 'lucide-react'
import type { RootState } from '../../../store'
import {
    listUsers, createUser, toggleBetaTester, listFeedback, updateFeedbackStatus,
    type AdminUser, type FeedbackReport,
} from '../api/admin.api'

type Tab = 'users' | 'feedback'

const StatusBadge = ({ status }: { status: FeedbackReport['status'] }) => {
    const map: Record<FeedbackReport['status'], string> = {
        pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
        accepted: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
        discarded: 'bg-secondary-100 text-secondary-500 dark:bg-secondary-700 dark:text-secondary-400',
        applied: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
    }
    const labels: Record<FeedbackReport['status'], string> = {
        pending: 'Pendiente', accepted: 'Aceptado', discarded: 'Descartado', applied: 'Aplicado',
    }
    return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${map[status]}`}>
            {labels[status]}
        </span>
    )
}

const SeverityBadge = ({ severity }: { severity: FeedbackReport['severity'] }) => {
    if (!severity) return null
    const map = {
        low: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
        medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
        high: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    }
    const labels = { low: 'Baja', medium: 'Media', high: 'Alta' }
    return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${map[severity]}`}>
            {labels[severity]}
        </span>
    )
}

const CreateUserModal = ({ onClose }: { onClose: () => void }) => {
    const queryClient = useQueryClient()
    const [email, setEmail] = useState('')
    const [fullName, setFullName] = useState('')
    const [tempPassword, setTempPassword] = useState<string | null>(null)
    const [copied, setCopied] = useState(false)

    const mutation = useMutation({
        mutationFn: () => createUser({ email: email.trim(), full_name: fullName.trim() }),
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ['admin-users'] })
            setTempPassword(res.data.temp_password)
        },
    })

    const handleCopy = async () => {
        if (!tempPassword) return
        await navigator.clipboard.writeText(tempPassword)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const isValid = email.includes('@') && fullName.trim().length > 1

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md bg-white dark:bg-secondary-800 rounded-2xl shadow-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold text-secondary-900 dark:text-white">Crear usuario</h2>
                    <button onClick={onClose} className="text-secondary-400 hover:text-secondary-600"><X size={18} /></button>
                </div>

                {!tempPassword ? (
                    <form onSubmit={e => { e.preventDefault(); mutation.mutate() }} className="space-y-3">
                        <div className="space-y-1">
                            <label className="text-xs font-medium text-secondary-600 dark:text-secondary-400">Nombre completo</label>
                            <input
                                value={fullName}
                                onChange={e => setFullName(e.target.value)}
                                placeholder="Juan García"
                                className="w-full px-3 py-2 border border-secondary-200 dark:border-secondary-600 rounded-xl bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-medium text-secondary-600 dark:text-secondary-400">Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="usuario@correo.com"
                                className="w-full px-3 py-2 border border-secondary-200 dark:border-secondary-600 rounded-xl bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                            />
                        </div>
                        {mutation.isError && (
                            <p className="text-xs text-red-500">Error al crear el usuario. Verifica que el email no esté registrado.</p>
                        )}
                        <div className="flex gap-2 justify-end pt-1">
                            <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-secondary-600 dark:text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded-xl transition-colors">
                                Cancelar
                            </button>
                            <button type="submit" disabled={!isValid || mutation.isPending} className="px-4 py-2 text-sm font-medium bg-primary-600 text-white rounded-xl hover:bg-primary-700 disabled:opacity-50 flex items-center gap-2 transition-colors">
                                {mutation.isPending && <Loader2 size={14} className="animate-spin" />}
                                Crear
                            </button>
                        </div>
                    </form>
                ) : (
                    <div className="space-y-4">
                        <p className="text-sm text-secondary-600 dark:text-secondary-400">
                            Usuario creado. Comparte esta contraseña temporal — solo se mostrará una vez.
                        </p>
                        <div className="flex items-center gap-2 bg-secondary-50 dark:bg-secondary-700 rounded-xl px-4 py-3">
                            <code className="flex-1 text-sm font-mono text-secondary-900 dark:text-white">{tempPassword}</code>
                            <button onClick={handleCopy} className="text-secondary-400 hover:text-secondary-600 transition-colors">
                                {copied ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
                            </button>
                        </div>
                        <button onClick={onClose} className="w-full py-2 text-sm font-medium bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors">
                            Listo
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}

const UsersTab = () => {
    const queryClient = useQueryClient()
    const [showCreate, setShowCreate] = useState(false)
    const { data, isLoading } = useQuery({
        queryKey: ['admin-users'],
        queryFn: () => listUsers().then(r => r.data),
    })

    const toggleMutation = useMutation({
        mutationFn: (userId: string) => toggleBetaTester(userId),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
    })

    if (isLoading) return (
        <div className="flex items-center justify-center py-12">
            <Loader2 size={20} className="animate-spin text-secondary-400" />
        </div>
    )

    const users: AdminUser[] = data ?? []

    return (
        <div className="space-y-4">
            <div className="flex justify-end">
                <button
                    onClick={() => setShowCreate(true)}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors"
                >
                    <Plus size={15} />
                    Crear usuario
                </button>
            </div>
            <div className="rounded-xl border border-secondary-200 dark:border-secondary-700 overflow-hidden">
                <table className="w-full text-sm">
                    <thead className="bg-secondary-50 dark:bg-secondary-800">
                        <tr>
                            <th className="text-left px-4 py-3 text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">Usuario</th>
                            <th className="text-left px-4 py-3 text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wide hidden sm:table-cell">Email</th>
                            <th className="text-center px-4 py-3 text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">Beta</th>
                            <th className="text-center px-4 py-3 text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">Admin</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-secondary-100 dark:divide-secondary-700">
                        {users.map(user => (
                            <tr key={user.id} className="bg-white dark:bg-secondary-800/50 hover:bg-secondary-50 dark:hover:bg-secondary-700/50 transition-colors">
                                <td className="px-4 py-3">
                                    <div className="font-medium text-secondary-900 dark:text-white">{user.full_name}</div>
                                    <div className="text-xs text-secondary-500 sm:hidden">{user.email}</div>
                                </td>
                                <td className="px-4 py-3 text-secondary-600 dark:text-secondary-400 hidden sm:table-cell">{user.email}</td>
                                <td className="px-4 py-3 text-center">
                                    <button
                                        onClick={() => toggleMutation.mutate(user.id)}
                                        disabled={toggleMutation.isPending}
                                        className="inline-flex items-center justify-center transition-colors disabled:opacity-60"
                                        title={user.is_beta_tester ? 'Desactivar beta' : 'Activar beta'}
                                    >
                                        {user.is_beta_tester
                                            ? <ToggleRight size={22} className="text-primary-600" />
                                            : <ToggleLeft size={22} className="text-secondary-400" />
                                        }
                                    </button>
                                </td>
                                <td className="px-4 py-3 text-center">
                                    {user.is_admin && (
                                        <Shield size={16} className="text-primary-600 mx-auto" />
                                    )}
                                </td>
                            </tr>
                        ))}
                        {users.length === 0 && (
                            <tr>
                                <td colSpan={4} className="px-4 py-8 text-center text-sm text-secondary-400">
                                    No hay usuarios registrados
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            {showCreate && <CreateUserModal onClose={() => setShowCreate(false)} />}
        </div>
    )
}

const FeedbackCard = ({
    r,
    onStatusChange,
    isPending,
}: {
    r: FeedbackReport
    onStatusChange: (id: string, status: FeedbackReport['status']) => void
    isPending: boolean
}) => (
    <div className="rounded-xl border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-800/50 p-4 space-y-2">
        <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${r.type === 'bug' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'}`}>
                    {r.type === 'bug' ? 'Bug' : 'Mejora'}
                </span>
                {r.module && <span className="text-xs text-secondary-500 dark:text-secondary-400">{r.module}</span>}
                <SeverityBadge severity={r.severity} />
            </div>
            <StatusBadge status={r.status} />
        </div>
        <p className="text-sm text-secondary-800 dark:text-secondary-200">{r.description}</p>
        {r.motivation && <p className="text-xs text-secondary-500 dark:text-secondary-400 italic">{r.motivation}</p>}
        <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-secondary-400">{r.user_name} · {new Date(r.created_at).toLocaleDateString('es-CO')}</span>
            <div className="flex gap-2">
                {r.status === 'pending' && (
                    <>
                        <button
                            onClick={() => onStatusChange(r.id, 'accepted')}
                            disabled={isPending}
                            className="text-xs px-3 py-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded-lg hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors disabled:opacity-60"
                        >
                            Aceptar
                        </button>
                        <button
                            onClick={() => onStatusChange(r.id, 'discarded')}
                            disabled={isPending}
                            className="text-xs px-3 py-1 bg-secondary-100 text-secondary-500 dark:bg-secondary-700 dark:text-secondary-400 rounded-lg hover:bg-secondary-200 dark:hover:bg-secondary-600 transition-colors disabled:opacity-60"
                        >
                            Descartar
                        </button>
                    </>
                )}
                {r.status === 'accepted' && (
                    <button
                        onClick={() => onStatusChange(r.id, 'applied')}
                        disabled={isPending}
                        className="text-xs px-3 py-1 bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-900/50 transition-colors disabled:opacity-60"
                    >
                        Aplicar
                    </button>
                )}
            </div>
        </div>
    </div>
)

const FeedbackTab = () => {
    const queryClient = useQueryClient()
    const { data, isLoading } = useQuery({
        queryKey: ['admin-feedback'],
        queryFn: () => listFeedback().then(r => r.data),
    })

    const statusMutation = useMutation({
        mutationFn: ({ id, status }: { id: string; status: FeedbackReport['status'] }) =>
            updateFeedbackStatus(id, status),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-feedback'] }),
    })

    if (isLoading) return (
        <div className="flex items-center justify-center py-12">
            <Loader2 size={20} className="animate-spin text-secondary-400" />
        </div>
    )

    const handleStatus = (id: string, status: FeedbackReport['status']) =>
        statusMutation.mutate({ id, status })

    const visible = ((data ?? []) as FeedbackReport[]).filter(r => r.status !== 'applied')
    const pending = visible.filter(r => r.status === 'pending')
    const accepted = visible.filter(r => r.status === 'accepted')

    if (visible.length === 0) return (
        <p className="text-center text-sm text-secondary-400 py-12">No hay reportes de feedback</p>
    )

    return (
        <div className="space-y-6">
            {pending.length > 0 && (
                <div className="space-y-3">
                    <h3 className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">Pendientes</h3>
                    {pending.map(r => (
                        <FeedbackCard key={r.id} r={r} onStatusChange={handleStatus} isPending={statusMutation.isPending} />
                    ))}
                </div>
            )}
            {accepted.length > 0 && (
                <div className="space-y-3">
                    <h3 className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">Aceptados</h3>
                    {accepted.map(r => (
                        <FeedbackCard key={r.id} r={r} onStatusChange={handleStatus} isPending={statusMutation.isPending} />
                    ))}
                </div>
            )}
        </div>
    )
}

const AdminPanel = () => {
    const user = useSelector((state: RootState) => state.auth.user)
    const [tab, setTab] = useState<Tab>('users')

    if (!user?.is_admin) return <Navigate to="/dashboard" replace />

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-primary-100 dark:bg-primary-900/30">
                    <Shield size={18} className="text-primary-600" />
                </div>
                <div>
                    <h1 className="text-lg font-bold text-secondary-900 dark:text-white">Administración</h1>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400">Gestión de usuarios y feedback de beta testers</p>
                </div>
            </div>

            <div className="flex border-b border-secondary-200 dark:border-secondary-700">
                {([['users', Users, 'Usuarios'], ['feedback', MessageSquare, 'Feedback']] as const).map(([id, Icon, label]) => (
                    <button
                        key={id}
                        onClick={() => setTab(id)}
                        className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                            tab === id
                                ? 'border-primary-600 text-primary-600'
                                : 'border-transparent text-secondary-500 hover:text-secondary-700 dark:text-secondary-400 dark:hover:text-secondary-200'
                        }`}
                    >
                        <Icon size={15} />
                        {label}
                    </button>
                ))}
            </div>

            {tab === 'users' ? <UsersTab /> : <FeedbackTab />}
        </div>
    )
}

export default AdminPanel
