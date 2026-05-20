import { fieldRegistry } from '@/features/fields/registry'
import { DragItemRepresentationCardProps } from './types'

export function DragItemRepresentationCard({ fieldType, message }: DragItemRepresentationCardProps) {
  const definition = fieldType ? fieldRegistry.get(fieldType) : null

  return (
    <div className="rounded-lg border-2 border-blue-500 bg-white p-4 shadow-lg opacity-80">
      {fieldType && definition ? (
        <div className="flex items-center gap-2">
          <definition.icon className="h-5 w-5 text-gray-600" />
          <span className="font-medium text-gray-700">{definition.label}</span>
        </div>
      ) : (
        <span className="font-medium text-gray-700">{message}</span>
      )}
    </div>
  )
}
