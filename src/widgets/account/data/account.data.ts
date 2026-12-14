import {
    User, Bell, Wallet, Flag, ArrowLeftRight,
    LineChart, Calculator, Settings, Shield, MapPin,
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
    { icon: User,          labelKey: 'account.myProfile',         descriptionKey: 'account.myProfileDescription',         route: '/profile' },
    { icon: Bell,          labelKey: 'account.notifications',     descriptionKey: 'account.notificationsDescription',     route: null },
    { icon: Wallet,        labelKey: 'account.pockets',           descriptionKey: 'account.pocketsDescription',           route: '/pockets' },
    { icon: Flag,          labelKey: 'account.goals',             descriptionKey: 'account.goalsDescription',             route: '/goals' },
    { icon: ArrowLeftRight, labelKey: 'account.debts',            descriptionKey: 'account.debtsDescription',             route: '/debts' },
    { icon: MapPin,        labelKey: 'account.events',            descriptionKey: 'account.eventsDescription',            route: '/events' },
    { icon: LineChart,     labelKey: 'account.charts',            descriptionKey: 'account.chartsDescription',            route: '/charts' },
    { icon: Calculator,    labelKey: 'account.projections',       descriptionKey: 'account.projectionsDescription',       route: '/projections' },
    { icon: Settings,      labelKey: 'common.settings',           descriptionKey: 'account.settingsDescription',          route: '/settings' },
    { icon: Shield,        labelKey: 'account.privacyAndSecurity', descriptionKey: 'account.privacyAndSecurityDescription', route: '/profile' },
]
