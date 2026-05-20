import { ReactNode } from 'react'

export type ShowProps<T> = {
  /**
   * Condition to evaluate. If truthy, renders children. If falsy, renders fallback or null.
   */
  when: T | undefined | null | false

  /**
   * Content to render when condition is truthy
   */
  children: ReactNode | ((value: NonNullable<T>) => ReactNode)

  /**
   * Optional content to render when condition is falsy
   */
  fallback?: ReactNode
}

export type IfProps = {
  condition: boolean
  children: ReactNode
  fallback?: ReactNode
}
