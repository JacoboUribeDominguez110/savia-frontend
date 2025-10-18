/**
 * Category Color Assignment Utility
 * 
 * This utility provides consistent color assignment for expense categories using a 4-color palette
 * that integrates with the existing Tailwind design system. Categories are assigned colors based
 * on a simple hash function to ensure consistent coloring across app sessions.
 */

export interface CategoryColorScheme {
  bg: string        // Background color class (e.g., 'bg-primary-100')
  text: string      // Text color class (e.g., 'text-primary-600')
  border: string    // Border color class (e.g., 'border-primary-200')
  accent: string    // Accent color for hover states (e.g., 'bg-primary-50')
}

// Define the 4-color palette using existing design system colors
const COLOR_PALETTE: CategoryColorScheme[] = [
  {
    bg: 'bg-primary-100',
    text: 'text-primary-600',
    border: 'border-primary-200',
    accent: 'bg-primary-50'
  },
  {
    bg: 'bg-accent-100',
    text: 'text-accent-600',
    border: 'border-accent-200',
    accent: 'bg-accent-50'
  },
  {
    bg: 'bg-blue-100',
    text: 'text-blue-600',
    border: 'border-blue-200',
    accent: 'bg-blue-50'
  },
  {
    bg: 'bg-orange-100',
    text: 'text-orange-600',
    border: 'border-orange-200',
    accent: 'bg-orange-50'
  }
]

/**
 * Simple hash function to generate a consistent number from a string
 * This ensures that the same category name always gets the same color
 */
function hashString(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32bit integer
  }
  return Math.abs(hash)
}

/**
 * Get the color scheme for a specific category
 * Categories with the same name will always receive the same color
 */
export function getCategoryColor(categoryName: string): CategoryColorScheme {
  const hash = hashString(categoryName.toLowerCase().trim())
  const colorIndex = hash % COLOR_PALETTE.length
  return COLOR_PALETTE[colorIndex]
}

/**
 * Get all available color schemes (useful for testing or preview purposes)
 */
export function getAllColorSchemes(): CategoryColorScheme[] {
  return [...COLOR_PALETTE]
}

/**
 * Get a preview of how different category names would be colored
 * Useful for debugging or ensuring good distribution
 */
export function getCategoryColorPreview(categoryNames: string[]): Array<{name: string, color: CategoryColorScheme}> {
  return categoryNames.map(name => ({
    name,
    color: getCategoryColor(name)
  }))
}