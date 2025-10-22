import { useState, useCallback } from 'react'

interface UsePendingChangesReturn<T> {
  originalValues: Record<string, T>
  currentValues: Record<string, T>
  modifiedIds: Set<string>
  updateValue: (id: string, value: T) => void
  reset: () => void
  commitChanges: () => void
  hasChanges: boolean
  getChanges: () => Array<{ id: string; value: T }>
}

export function usePendingChanges<T>(
  initialData: Record<string, T>
): UsePendingChangesReturn<T> {
  const [originalValues, setOriginalValues] = useState<Record<string, T>>(initialData)
  const [currentValues, setCurrentValues] = useState<Record<string, T>>(initialData)
  const [modifiedIds, setModifiedIds] = useState<Set<string>>(new Set())

  const updateValue = useCallback((id: string, value: T) => {
    setCurrentValues(prev => ({
      ...prev,
      [id]: value
    }))

    setModifiedIds(prev => {
      const newSet = new Set(prev)
      if (JSON.stringify(value) !== JSON.stringify(originalValues[id])) {
        newSet.add(id)
      } else {
        newSet.delete(id)
      }
      return newSet
    })
  }, [originalValues])

  const reset = useCallback(() => {
    setCurrentValues(originalValues)
    setModifiedIds(new Set())
  }, [originalValues])

  const commitChanges = useCallback(() => {
    setOriginalValues(currentValues)
    setModifiedIds(new Set())
  }, [currentValues])

  const getChanges = useCallback(() => {
    return Array.from(modifiedIds).map(id => ({
      id,
      value: currentValues[id]
    }))
  }, [modifiedIds, currentValues])

  return {
    originalValues,
    currentValues,
    modifiedIds,
    updateValue,
    reset,
    commitChanges,
    hasChanges: modifiedIds.size > 0,
    getChanges
  }
}
