/**
 * Date formatting constants
 */
export const DATE_FORMATS = {
  /** Example: 5/19/2026 */
  SHORT: {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  } as Intl.DateTimeFormatOptions,

  /** Example: May 19, 2026 */
  LONG: {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  } as Intl.DateTimeFormatOptions,

  /** Example: May 19, 2026, 2:30 PM */
  LONG_WITH_TIME: {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  } as Intl.DateTimeFormatOptions,

  /** Example: 5/19/26, 2:30 PM */
  SHORT_WITH_TIME: {
    year: '2-digit',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  } as Intl.DateTimeFormatOptions,
} as const

/**
 * Format a date string or Date object to localized string
 */
export function formatDate(
  date: string | Date,
  format: keyof typeof DATE_FORMATS = 'SHORT'
): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  return dateObj.toLocaleDateString(undefined, DATE_FORMATS[format])
}

/**
 * Format a date string or Date object with time
 */
export function formatDateTime(
  date: string | Date,
  format: 'LONG_WITH_TIME' | 'SHORT_WITH_TIME' = 'LONG_WITH_TIME'
): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  return dateObj.toLocaleString(undefined, DATE_FORMATS[format])
}
