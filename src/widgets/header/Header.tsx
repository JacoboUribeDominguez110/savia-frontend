import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import type { LucideIcon } from 'lucide-react'
import {
  DollarSign,
  User,
  X,
  TrendingUp,
  TrendingDown,
  Settings,
  Bell,
  LogOut,
  ChevronRight,
  Shield,
  Wallet,
  Flag,
  ArrowLeftRight,
  LineChart,
  Receipt,
  Home,
  Calculator,
} from 'lucide-react'
import { useNavigate, NavLink } from 'react-router-dom'
import { useLogout } from '../../features/auth/hooks/useLogout'

const formatCOP = (value: number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value)

const ACCOUNT = {
  name: 'Juan Pérez',
  email: 'juan.perez@email.com',
  initials: 'JP',
  plan: 'Personal',
  income: 5100000,
  expenses: 2910000,
  savings: 2190000,
}

interface AccountDrawerProps {
  isOpen: boolean
  onClose: () => void
}

const AccountDrawer = ({ isOpen, onClose }: AccountDrawerProps) => {

  const navigate = useNavigate();
  const logout = useLogout()

  const handleNavigate = (route: string) => {
    navigate(route)
    onClose();
  }

  const MENU_ITEMS = [
    { icon: User, label: 'Mi perfil', description: 'Información personal', onClick: () => null },
    { icon: Bell, label: 'Notificaciones', description: '3 sin leer', badge: 3, onClick: () => null },
    { icon: Wallet, label: 'Bolsillos', description: 'Organiza tus gastos por categoría', onClick: () => handleNavigate('/pockets') },
    { icon: Flag, label: 'Objetivos', description: 'Planifica tus metas a corto, mediano y largo plazo', onClick: () => handleNavigate('/goals') },
    { icon: ArrowLeftRight, label: 'Deudas', description: 'Controla lo que te deben y lo que debes', onClick: () => handleNavigate('/debts') },
    { icon: LineChart, label: 'Gráficas', description: 'Visualiza tus finanzas con gráficas interactivas', onClick: () => handleNavigate('/charts') },
    { icon: Calculator, label: 'Proyecciones', description: 'Simula escenarios y calcula tu capacidad de ahorro', onClick: () => handleNavigate('/projections') },
    { icon: Settings, label: 'Configuración', description: 'Preferencias de la app', onClick: () => null },
    { icon: Shield, label: 'Privacidad y seguridad', description: 'Contraseña y acceso', onClick: () => null },
  ]

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  const savingsRate = Math.round((ACCOUNT.savings / ACCOUNT.income) * 100)

  return createPortal(
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-black/40 z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
      />

      <div
        className={`fixed top-0 right-0 h-full w-80 bg-white z-50 shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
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
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center shrink-0 ring-2 ring-white/10">
              <span className="text-white text-lg font-bold">{ACCOUNT.initials}</span>
            </div>
            <div className="min-w-0">
              <p className="text-white font-semibold text-base leading-tight">{ACCOUNT.name}</p>
              <p className="text-secondary-400 text-xs mt-0.5 truncate">{ACCOUNT.email}</p>
              <span className="inline-block mt-1.5 text-xs font-medium px-2 py-0.5 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 text-white">
                {ACCOUNT.plan}
              </span>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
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
                <span className="text-sm font-semibold text-primary-600">{formatCOP(ACCOUNT.income)}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-accent-100">
                    <TrendingDown size={14} className="text-accent-600" />
                  </div>
                  <span className="text-sm text-secondary-600">Gastos</span>
                </div>
                <span className="text-sm font-semibold text-accent-600">{formatCOP(ACCOUNT.expenses)}</span>
              </div>
              <div className="pt-1">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-secondary-500">Tasa de ahorro</span>
                  <span className="text-xs font-semibold text-primary-600">{savingsRate}%</span>
                </div>
                <div className="w-full bg-secondary-100 rounded-full h-1.5">
                  <div
                    className="bg-primary-500 h-1.5 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(savingsRate, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-secondary-500 mt-1">
                  {formatCOP(ACCOUNT.savings)} disponibles
                </p>
              </div>
            </div>
          </div>
          <div className="px-3 py-3">
            <p className="text-xs font-semibold text-secondary-500 uppercase tracking-wide px-2 mb-2">
              Opciones
            </p>
            <div className="space-y-0.5">
              {MENU_ITEMS.map(({ icon: Icon, label, description, badge, onClick }) => (
                <button
                  key={label}
                  className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-secondary-50 transition-colors group text-left"
                  onClick={onClick}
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
}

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
                {ACCOUNT.name.split(' ')[0]}
              </span>
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center relative">
                <span className="text-white text-xs font-bold">{ACCOUNT.initials}</span>
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-accent-400 rounded-full border border-white" />
              </div>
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
