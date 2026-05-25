import { fieldRegistry } from '@/features/fields/registry'
import { Field } from '@/shared/types'

export type ValidationResult = {
  success: boolean
  errors: Map<string, string>
}

/**
 * Validate form data using custom validators
 * Returns validation result with field-level errors
 */
export function validateFormData(
  data: Record<string, unknown>,
  fields: Field[],
  visibility: Map<string, boolean>,
  required: Map<string, boolean>
): ValidationResult {
  const errors = new Map<string, string>()

  fields.forEach((field) => {
    const definition = fieldRegistry.get(field.type)
    if (!definition || !definition.validate) return

    const isVisible = visibility.get(field.id) ?? true
    const isRequired = required.get(field.id) ?? false
    const value = data[field.id]

    // Only validate visible fields
    if (!isVisible) return

    const error = definition.validate(value, field, isRequired)
    if (error) {
      errors.set(field.id, error)
    }
  })

  return {
    success: errors.size === 0,
    errors,
  }
}

/**
 * Build default values for form fields
 */
export function buildDefaultValues(fields: Field[]) {
  const defaults: Record<string, any> = {}

  fields.forEach((field) => {
    switch (field.type) {
      case 'text':
      case 'textarea':
        defaults[field.id] = ''
        break
      case 'number':
        defaults[field.id] = ''
        break
      case 'date':
        if ('prefillToday' in field.config && field.config.prefillToday) {
          defaults[field.id] = new Date().toISOString().split('T')[0]
        } else {
          defaults[field.id] = ''
        }
        break
      case 'single-select':
        defaults[field.id] = ''
        break
      case 'multi-select':
        defaults[field.id] = []
        break
      case 'calculation':
        // Calculation fields start with null, will be computed on first render
        defaults[field.id] = null
        break
      case 'section-header':
        // Section headers don't have values
        break
      default:
        defaults[field.id] = ''
    }
  })

  return defaults
}
