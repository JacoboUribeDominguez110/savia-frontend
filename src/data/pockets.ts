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
    headerBg: 'bg-primary-50 dark:bg-primary-900/20',
    text: 'text-primary-600 dark:text-primary-400',
    icon: 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400',
    dot: 'bg-primary-500',
  },
  accent: {
    border: 'border-accent-500',
    headerBg: 'bg-accent-50 dark:bg-accent-900/20',
    text: 'text-accent-600 dark:text-accent-400',
    icon: 'bg-accent-100 dark:bg-accent-900/30 text-accent-600 dark:text-accent-400',
    dot: 'bg-accent-500',
  },
  info: {
    border: 'border-blue-400',
    headerBg: 'bg-blue-50 dark:bg-blue-900/20',
    text: 'text-blue-600 dark:text-blue-400',
    icon: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
    dot: 'bg-blue-400',
  },
  success: {
    border: 'border-success',
    headerBg: 'bg-green-50 dark:bg-green-900/20',
    text: 'text-success dark:text-green-400',
    icon: 'bg-green-100 dark:bg-green-900/30 text-success dark:text-green-400',
    dot: 'bg-success',
  },
}
