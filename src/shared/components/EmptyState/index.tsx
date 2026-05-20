import { EmptyStateIcon } from '../icons'
import type { EmptyStateProps } from './types'

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="text-gray-400 mb-4">
        {icon || <EmptyStateIcon className="h-12 w-12" />}
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-500 mb-6">{description}</p>
      {action && <div>{action}</div>}
    </div>
  )
}

export type { EmptyStateProps }
