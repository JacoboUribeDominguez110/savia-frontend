export type PocketColor = 'primary' | 'accent' | 'info' | 'success'

export interface PocketExpense {
  id: number
  name: string
  amount: number
  type?: string
}

export interface Pocket {
  id: string
  name: string
  color: PocketColor
  expenses: PocketExpense[]
}

export const POCKET_COLOR_CONFIG: Record<PocketColor, {
  border: string
  headerBg: string
  text: string
  icon: string
  dot: string
}> = {
  primary: {
    border: 'border-primary-500',
    headerBg: 'bg-primary-50',
    text: 'text-primary-600',
    icon: 'bg-primary-100 text-primary-600',
    dot: 'bg-primary-500',
  },
  accent: {
    border: 'border-accent-500',
    headerBg: 'bg-accent-50',
    text: 'text-accent-600',
    icon: 'bg-accent-100 text-accent-600',
    dot: 'bg-accent-500',
  },
  info: {
    border: 'border-blue-400',
    headerBg: 'bg-blue-50',
    text: 'text-blue-600',
    icon: 'bg-blue-100 text-blue-600',
    dot: 'bg-blue-400',
  },
  success: {
    border: 'border-success',
    headerBg: 'bg-green-50',
    text: 'text-success',
    icon: 'bg-green-100 text-success',
    dot: 'bg-success',
  },
}
