import { LoadingStateProps } from './types'

export function LoadingState({ isCreatingNew }: LoadingStateProps) {
  return (
    <div className="flex h-screen items-center justify-center">
      <div className="text-center">
        <p className="text-lg text-gray-600">
          {isCreatingNew ? 'Creating new form...' : 'Loading...'}
        </p>
      </div>
    </div>
  )
}
