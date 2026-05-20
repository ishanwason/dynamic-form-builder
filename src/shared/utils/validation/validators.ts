/**
 * Lightweight custom validators
 * Each validator returns an error message or null if valid
 */

export type ValidationError = string | null

/**
 * Email validation using simple regex
 */
export function validateEmail(value: string): ValidationError {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(value)) {
    return 'Please enter a valid email address'
  }
  return null
}

/**
 * URL validation
 */
export function validateUrl(value: string): ValidationError {
  try {
    new URL(value)
    return null
  } catch {
    return 'Please enter a valid URL'
  }
}

/**
 * Phone number validation (flexible format)
 */
export function validatePhone(value: string): ValidationError {
  const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/
  if (!phoneRegex.test(value)) {
    return 'Please enter a valid phone number'
  }
  return null
}

/**
 * Custom regex validation
 */
export function validateRegex(
  value: string,
  pattern: string,
  errorMessage?: string
): ValidationError {
  try {
    const regex = new RegExp(pattern)
    if (!regex.test(value)) {
      return errorMessage || 'Invalid format'
    }
    return null
  } catch {
    // Invalid regex pattern
    return null
  }
}

/**
 * Check if value is empty (null, undefined, empty string, empty array)
 */
export function isEmpty(value: unknown): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === 'string' && value.trim() === '') return true
  if (Array.isArray(value) && value.length === 0) return true
  return false
}

/**
 * Validate required field
 */
export function validateRequired(value: unknown, fieldLabel?: string): ValidationError {
  if (isEmpty(value)) {
    return fieldLabel ? `${fieldLabel} is required` : 'This field is required'
  }
  return null
}

/**
 * Validate string min length
 */
export function validateMinLength(value: string, min: number): ValidationError {
  if (value.length < min) {
    return `Minimum ${min} characters required`
  }
  return null
}

/**
 * Validate string max length
 */
export function validateMaxLength(value: string, max: number): ValidationError {
  if (value.length > max) {
    return `Maximum ${max} characters allowed`
  }
  return null
}

/**
 * Validate number is valid
 */
export function validateNumber(value: unknown): ValidationError {
  const num = Number(value)
  if (isNaN(num)) {
    return 'Please enter a valid number'
  }
  return null
}

/**
 * Validate number min value
 */
export function validateMin(value: number, min: number): ValidationError {
  if (value < min) {
    return `Minimum value is ${min}`
  }
  return null
}

/**
 * Validate number max value
 */
export function validateMax(value: number, max: number): ValidationError {
  if (value > max) {
    return `Maximum value is ${max}`
  }
  return null
}

/**
 * Validate array min length
 */
export function validateArrayMin(value: unknown[], min: number, message?: string): ValidationError {
  if (value.length < min) {
    return message || `At least ${min} item(s) required`
  }
  return null
}
