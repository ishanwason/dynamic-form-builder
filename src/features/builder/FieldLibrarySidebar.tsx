import { useDraggable } from '@dnd-kit/core'
import { fieldRegistry } from '@/features/fields/registry'
import { FieldDefinition, FieldType } from '@/shared/types'

type FieldLibrarySidebarProps = {
  onAddField?: (fieldType: FieldType) => void
  isMobile?: boolean
}

export function FieldLibrarySidebar({ onAddField, isMobile }: FieldLibrarySidebarProps) {
  const allFields = fieldRegistry.getAll()

  if (isMobile) {
    return (
      <div className="w-full">
        <div className="grid gap-3">
          {allFields.map((definition) => (
            <button
              key={definition.type}
              onClick={() => onAddField?.(definition.type)}
              className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4 hover:border-blue-500 hover:bg-blue-50 transition-colors text-left w-full"
            >
              <definition.icon className="h-6 w-6 text-gray-600" />
              <div className="flex-1">
                <div className="font-medium text-gray-900">{definition.label}</div>
                <div className="text-xs text-gray-500 capitalize">{definition.category}</div>
              </div>
              <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <aside className="w-[200px] border-r bg-gray-50 p-4 overflow-y-auto">
      <h3 className="mb-2 font-semibold text-gray-900">Fields</h3>
      <p className="mb-4 text-xs text-gray-500">Drag or click to add</p>
      <div className="space-y-2">
        {allFields.map((definition) => (
          <DraggableFieldType
            key={definition.type}
            definition={definition}
            onAdd={() => onAddField?.(definition.type)}
          />
        ))}
      </div>
    </aside>
  )
}

type DraggableFieldTypeProps = {
  definition: FieldDefinition
  onAdd: () => void
}

function DraggableFieldType({ definition, onAdd }: DraggableFieldTypeProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `field-type-${definition.type}`,
    data: { type: 'field-type', fieldType: definition.type },
  })

  return (
    <div
      ref={setNodeRef}
      className={`flex items-center gap-2 rounded-lg border bg-white p-3 transition-colors group ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      <div
        {...listeners}
        {...attributes}
        className="flex-1 flex items-center gap-2 cursor-move hover:text-blue-600"
        title="Drag to canvas"
      >
        <definition.icon className="h-5 w-5 text-gray-600 group-hover:text-blue-600" />
        <span className="text-sm font-medium text-gray-700 group-hover:text-blue-600">
          {definition.label}
        </span>
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation()
          onAdd()
        }}
        className="p-1 rounded hover:bg-blue-50 text-blue-600"
        title="Click to add"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      </button>
    </div>
  )
}
