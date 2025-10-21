export const CATEGORY_VIEW_TYPES = {
  MONTHLY: 'monthly',
  BIWEEKLY: 'biweekly'
} as const

export type ViewType = typeof CATEGORY_VIEW_TYPES[keyof typeof CATEGORY_VIEW_TYPES]