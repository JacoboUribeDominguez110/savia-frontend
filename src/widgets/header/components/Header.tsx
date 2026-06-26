import { useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { DollarSign, TrendingUp, ArrowLeftRight, Receipt, Home } from 'lucide-react'
import { NavLink } from 'react-router-dom'

import { useQuery } from '@tanstack/react-query'
import { AccountDrawer, UserAvatar } from '../../account'
import { getDrawerUserInfo } from '../../account/api/account.api'

const NavItem = ({ to, icon: Icon, label }: { to: string; icon: LucideIcon; label: string }) => (
    <NavLink to={to} className="relative flex items-center gap-2 px-5 py-3 text-sm font-medium transition-colors duration-200 group">
        {({ isActive }) => (
            <>
                <Icon
                    size={15}
                    className={isActive ? 'text-primary-600' : 'text-secondary-500 group-hover:text-secondary-600'}
                />
                <span className={isActive ? 'text-primary-600' : 'text-secondary-500 group-hover:text-secondary-800'}>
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
    const { data } = useQuery({
        queryKey: ['user-profile'],
        queryFn: () => getDrawerUserInfo().then(res => res.data),
        staleTime: 5 * 60 * 1000,
    })
    const profile = data?.user ?? null

    return (
        <>
            <header className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-12">
                        <div className="flex items-center space-x-2">
                            <div className="p-1.5 rounded-full bg-gradient-to-br from-primary-400 to-accent-500">
                                <DollarSign size={16} className="text-white" />
                            </div>
                            <h1 className="text-secondary-900 text-base font-bold tracking-tight">
                                Finanzas{' '}
                                <span className="text-primary-600">Personales</span>
                            </h1>
                        </div>
                        <button
                            onClick={() => setIsDrawerOpen(true)}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-secondary-200 hover:border-primary-300 hover:bg-primary-50 transition-all duration-200"
                            title="Mi cuenta"
                        >
                            <span className="text-secondary-700 text-sm font-medium hidden sm:block">
                                {profile?.full_name.split(' ')[0] ?? ''}
                            </span>
                            <UserAvatar size="sm" showIndicator />
                        </button>
                    </div>
                </div>
                <div className="border-t border-secondary-100">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex">
                            <NavItem to="/dashboard" icon={TrendingUp} label="Dashboard" />
                            <NavItem to="/expenses" icon={Receipt} label="Presupuesto" />
                            <NavItem to="/shared" icon={Home} label="Presupuesto Compartidos" />
                            <NavItem to="/transactions" icon={ArrowLeftRight} label="Transacciones" />
                        </div>
                    </div>
                </div>
            </header>

            <AccountDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
        </>
    )
}

export default Header
