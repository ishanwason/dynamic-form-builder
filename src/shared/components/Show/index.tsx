import type { ShowProps, IfProps } from './types'

/**
 * Declarative conditional rendering component
 *
 * @example
 * // Simple conditional
 * <Show when={isLoggedIn}>
 *   <Dashboard />
 * </Show>
 *
 * @example
 * // With fallback (if-else)
 * <Show when={isLoading} fallback={<Content />}>
 *   <Spinner />
 * </Show>
 *
 * @example
 * // With render function (access the value)
 * <Show when={user}>
 *   {(user) => <div>Hello {user.name}</div>}
 * </Show>
 */
export function Show<T>({ when, children, fallback = null }: ShowProps<T>) {
  if (!when) {
    return <>{fallback}</>
  }

  if (typeof children === 'function') {
    return <>{children(when as NonNullable<T>)}</>
  }

  return <>{children}</>
}

/**
 * Alternative component for simple boolean conditions (no value needed)
 *
 * @example
 * <If condition={hasPermission}>
 *   <AdminPanel />
 * </If>
 */
export function If({ condition, children, fallback = null }: IfProps) {
  return condition ? <>{children}</> : <>{fallback}</>
}

export type { ShowProps, IfProps }
