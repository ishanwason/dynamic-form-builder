import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  useSelectField,
  useDeleteField,
  useSelectedFieldId,
} from '@/shared/store/selectors'
import { fieldRegistry } from '@/features/fields/registry'
import { Field } from '@/shared/types'
import { cn } from '@/shared/utils/cn'

interface SortableFieldItemProps {
  field: Field
  onClick?: () => void
  isSelected?: boolean
  onDelete?: () => void
}

export function SortableFieldItem({ field, onClick, isSelected: isSelectedProp, onDelete }: SortableFieldItemProps) {
  const selectField = useSelectField()
  const deleteField = useDeleteField()
  const selectedFieldId = useSelectedFieldId()

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: field.id,
    data: { type: 'field', field },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const definition = fieldRegistry.get(field.type)
  if (!definition) return null

  const isSelected = isSelectedProp !== undefined ? isSelectedProp : selectedFieldId === field.id
  const handleClick = onClick || (() => selectField(field.id))
  const handleDelete = onDelete || (() => {
    if (confirm('Delete this field?')) deleteField(field.id)
  })

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group relative rounded-lg border bg-white p-4 cursor-pointer',
        'hover:border-blue-400 transition-colors',
        isSelected && 'border-blue-500 ring-2 ring-blue-500 ring-opacity-20',
        isDragging && 'opacity-50'
      )}
      onClick={handleClick}
    >
      {/* Drag handle */}
      <div
        {...listeners}
        {...attributes}
        className="absolute left-2 top-2 cursor-move opacity-0 group-hover:opacity-100"
      >
        <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
        </svg>
      </div>

      <div className="pl-6 pr-20">
        <definition.BuilderPreview field={field} />
      </div>

      {/* Action buttons */}
      <div className="absolute right-2 top-2 flex gap-1">
        {/* Settings button - always visible */}
        <button
          onClick={(e) => {
            e.stopPropagation()
            handleClick()
          }}
          className="p-1.5 hover:bg-blue-100 rounded transition-colors"
          title="Configure field"
        >
          <svg className="h-4 w-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>

        {/* Delete button - shows on hover */}
        <button
          onClick={(e) => {
            e.stopPropagation()
            handleDelete()
          }}
          className="p-1.5 hover:bg-red-100 rounded opacity-0 group-hover:opacity-100 transition-opacity"
          title="Delete field"
        >
          <svg className="h-4 w-4 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  )
}
