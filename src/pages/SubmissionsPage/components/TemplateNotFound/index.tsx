import { Button } from '@/shared/components'
import { TemplateNotFoundProps } from './types'

export function TemplateNotFound({ onBackToDashboard }: TemplateNotFoundProps) {
  return (
    <div className="flex h-screen items-center justify-center">
      <div className="text-center">
        <p className="text-lg text-gray-600">Template not found</p>
        <Button onClick={onBackToDashboard} className="mt-4">
          Back to Dashboard
        </Button>
      </div>
    </div>
  )
}
