import {
    User, Bell, Wallet, Flag, ArrowLeftRight,
    LineChart, Calculator, Settings, Shield,
} from 'lucide-react'
import type { MenuItemConfig } from '../types/account.types'

export const ACCOUNT = {
    name: 'Juan Pérez',
    email: 'juan.perez@email.com',
    initials: 'JP',
    plan: 'Personal',
    income: 5100000,
    expenses: 2910000,
    savings: 2190000,
}

export const MENU_ITEMS_CONFIG: MenuItemConfig[] = [
    { icon: User,          label: 'Mi perfil',              description: 'Información personal',                               route: '/profile' },
    { icon: Bell,          label: 'Notificaciones',          description: 'Alertas y recordatorios',                               route: null },
    { icon: Wallet,        label: 'Bolsillos',               description: 'Organiza tus gastos por categoría',                 route: '/pockets' },
    { icon: Flag,          label: 'Objetivos',               description: 'Planifica tus metas a corto, mediano y largo plazo', route: '/goals' },
    { icon: ArrowLeftRight, label: 'Deudas',                 description: 'Controla lo que te deben y lo que debes',           route: '/debts' },
    { icon: LineChart,     label: 'Gráficas',                description: 'Visualiza tus finanzas con gráficas interactivas',  route: '/charts' },
    { icon: Calculator,    label: 'Proyecciones',            description: 'Simula escenarios y calcula tu capacidad de ahorro', route: '/projections' },
    { icon: Settings,      label: 'Configuración',           description: 'Preferencias de la app',                           route: '/profile' },
    { icon: Shield,        label: 'Privacidad y seguridad',  description: 'Contraseña y acceso',                               route: '/profile' },
]
