import { createPortal } from 'react-dom'
import { X, TrendingUp, TrendingDown, ChevronRight, LogOut, Users, Plus, Crown } from 'lucide-react'

import { useAccountDrawer } from '../hooks/useAccountDrawer'
import { ACCOUNT } from '../data/account.data'
import { copFormatter } from '../../../utils/format'
import type { AccountDrawerProps } from '../types/account.types'
import UserAvatar from './UserAvatar'
import ProfileModal from './ProfileModal'

const AccountDrawer = ({ isOpen, onClose }: AccountDrawerProps) => {
    const { user, financialSummary, families, logout, menuItems, goToCreateFamily, navigate, isProfileModalOpen, closeProfileModal } = useAccountDrawer({ isOpen, onClose })

    const displayName = user?.full_name ?? ACCOUNT.name
    const displayEmail = user?.email ?? ACCOUNT.email

    const drawer = createPortal(
        <>
            <div
                onClick={onClose}
                className={`fixed inset-0 bg-black/40 z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            />

            <div
                className={`fixed top-0 right-0 h-full w-80 bg-white z-50 shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
            >
                <div className="bg-secondary-900 px-5 pt-5 pb-6">
                    <div className="flex items-center justify-between mb-5">
                        <span className="text-secondary-400 text-xs font-semibold uppercase tracking-widest">Mi cuenta</span>
                        <button
                            onClick={onClose}
                            className="p-1.5 rounded-lg text-secondary-500 hover:text-white hover:bg-white/10 transition-colors"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    <div className="flex items-center gap-4">
                        <UserAvatar size="lg" />
                        <div className="min-w-0">
                            <p className="text-white font-semibold text-base leading-tight">{displayName}</p>
                            <p className="text-secondary-400 text-xs mt-0.5 truncate">{displayEmail}</p>
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                    <div className="px-5 py-4 border-b border-secondary-100">
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-xs font-semibold text-secondary-500 uppercase tracking-wide">Familia</p>
                            <button onClick={goToCreateFamily} className="flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700 transition-colors px-2 py-1 rounded-lg hover:bg-primary-50">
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
                                        className="w-full flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-secondary-50 transition-colors group text-left"
                                    >
                                        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center shrink-0">
                                            <Users size={13} className="text-white" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-medium text-secondary-900 truncate">{f.name}</p>
                                            <p className="text-[10px] text-secondary-400">{f.total_members} miembros</p>
                                        </div>
                                        {f.role === 'admin' && <Crown size={11} className="text-accent-400 shrink-0" />}
                                        <ChevronRight size={13} className="text-secondary-300 group-hover:text-secondary-500 shrink-0 transition-colors" />
                                    </button>
                                ))}
                                <button
                                    onClick={() => { navigate('/families'); onClose() }}
                                    className="w-full text-xs text-primary-600 hover:text-primary-700 font-medium py-1.5 hover:bg-primary-50 rounded-xl transition-colors"
                                >
                                    Ver más familias
                                </button>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-2 py-3 text-center">
                                <div className="p-2.5 rounded-full bg-secondary-100">
                                    <Users size={18} className="text-secondary-400" />
                                </div>
                                <p className="text-xs text-secondary-500 leading-snug">
                                    No perteneces a ninguna familia aún.<br />
                                    <span onClick={goToCreateFamily} className="text-primary-600 font-medium cursor-pointer hover:underline">Crea una</span> o pide que te inviten.
                                </p>
                            </div>
                        )}
                    </div>

                    {financialSummary && (
                        <div className="px-5 py-4 border-b border-secondary-100">
                            <p className="text-xs font-semibold text-secondary-500 uppercase tracking-wide mb-3">
                                Resumen del mes
                            </p>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="p-1.5 rounded-lg bg-primary-100">
                                            <TrendingUp size={14} className="text-primary-600" />
                                        </div>
                                        <span className="text-sm text-secondary-600">Ingresos</span>
                                    </div>
                                    <span className="text-sm font-semibold text-primary-600">{copFormatter.format(financialSummary.income)}</span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="p-1.5 rounded-lg bg-accent-100">
                                            <TrendingDown size={14} className="text-accent-600" />
                                        </div>
                                        <span className="text-sm text-secondary-600">Gastos</span>
                                    </div>
                                    <span className="text-sm font-semibold text-accent-600">{copFormatter.format(financialSummary.expenses)}</span>
                                </div>

                                <div className="pt-1">
                                    <div className="flex items-center justify-between mb-1.5">
                                        <span className="text-xs text-secondary-500">Tasa de ahorro</span>
                                        <span className="text-xs font-semibold text-primary-600">{Math.round(financialSummary.savings_rate)}%</span>
                                    </div>
                                    <div className="w-full bg-secondary-100 rounded-full h-1.5">
                                        <div
                                            className="bg-primary-500 h-1.5 rounded-full transition-all duration-500"
                                            style={{ width: `${Math.min(financialSummary.savings_rate, 100)}%` }}
                                        />
                                    </div>
                                    <p className="text-xs text-secondary-500 mt-1">
                                        {copFormatter.format(financialSummary.available)} disponibles
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="px-3 py-3">
                        <p className="text-xs font-semibold text-secondary-500 uppercase tracking-wide px-2 mb-2">
                            Opciones
                        </p>
                        <div className="space-y-0.5">
                            {menuItems.map(({ icon: Icon, label, description, badge, onClick }) => (
                                <button
                                    key={label}
                                    onClick={onClick}
                                    className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-secondary-50 transition-colors group text-left"
                                >
                                    <div className="p-2 rounded-lg bg-secondary-100 group-hover:bg-secondary-200 transition-colors shrink-0">
                                        <Icon size={16} className="text-secondary-600" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-secondary-900">{label}</p>
                                        <p className="text-xs text-secondary-500 truncate">{description}</p>
                                    </div>
                                    {badge ? (
                                        <span className="shrink-0 text-xs font-bold px-1.5 py-0.5 rounded-full bg-accent-100 text-accent-700">
                                            {badge}
                                        </span>
                                    ) : (
                                        <ChevronRight size={15} className="text-secondary-300 group-hover:text-secondary-500 shrink-0 transition-colors" />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="px-5 py-4 border-t border-secondary-100">
                    <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-secondary-600 hover:bg-secondary-50 transition-colors group">
                        <div className="p-2 rounded-lg bg-secondary-100 group-hover:bg-secondary-200 transition-colors">
                            <LogOut size={15} className="text-secondary-500" />
                        </div>
                        <span className="text-sm font-medium">Cerrar sesión</span>
                    </button>
                </div>
            </div>
        </>,
        document.body
    )

    return (
        <>
            {drawer}
            <ProfileModal isOpen={isProfileModalOpen} onClose={closeProfileModal} user={user} />
        </>
    )
}

export default AccountDrawer
