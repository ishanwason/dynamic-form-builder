import { useStore } from '../index'

// ============================================
// Field Selectors
// ============================================

/**
 * Get currently selected field ID
 */
export const useSelectedFieldId = () => useStore((state) => state.selectedFieldId)

/**
 * Get selected field from active template
 */
export const useSelectedField = () =>
  useStore((state) => {
    const template = state.getActiveTemplate()
    if (!template || !state.selectedFieldId) return undefined
    return template.fields.find((f) => f.id === state.selectedFieldId)
  })

// ============================================
// Field Actions
// ============================================

/**
 * Select a field by ID
 */
export const useSelectField = () => useStore((state) => state.selectField)

/**
 * Add field to active template
 */
export const useAddField = () => useStore((state) => state.addField)

/**
 * Update field in active template
 */
export const useUpdateField = () => useStore((state) => state.updateField)

/**
 * Delete field from active template
 */
export const useDeleteField = () => useStore((state) => state.deleteField)

/**
 * Reorder fields in active template
 */
export const useReorderFields = () => useStore((state) => state.reorderFields)
