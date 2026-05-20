import { useShallow } from 'zustand/shallow'
import { useStore } from '../index'

// ============================================
// Template Selectors
// ============================================

/**
 * Get all templates
 */
export const useTemplates = () => useStore((state) => state.templates)

/**
 * Get active template ID
 */
export const useActiveTemplateId = () => useStore((state) => state.activeTemplateId)

/**
 * Get template by ID
 */
export const useTemplateById = (id: string | undefined) =>
  useStore(useShallow((state) => state.templates.find((t) => t.id === id)))

/**
 * Get active template (computed)
 */
export const useActiveTemplate = () => useStore((state) => state.getActiveTemplate())

// ============================================
// Template Actions
// ============================================

/**
 * Add new template
 */
export const useAddTemplate = () => useStore((state) => state.addTemplate)

/**
 * Update existing template
 */
export const useUpdateTemplate = () => useStore((state) => state.updateTemplate)

/**
 * Delete template
 */
export const useDeleteTemplate = () => useStore((state) => state.deleteTemplate)

/**
 * Set active template
 */
export const useSetActiveTemplate = () => useStore((state) => state.setActiveTemplate)
