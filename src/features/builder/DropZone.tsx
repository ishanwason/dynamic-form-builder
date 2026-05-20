import { useDroppable } from '@dnd-kit/core'
import { EmptyState } from '@/shared/components'

export function DropZone() {
  const { setNodeRef, isOver } = useDroppable({
    id: 'canvas-drop-zone',
  })

  return (
    <div
      ref={setNodeRef}
      className={`min-h-[400px] rounded-lg border-2 border-dashed transition-colors ${
        isOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white'
      }`}
    >
      <EmptyState
        title="No fields yet"
        description="Drag fields from the sidebar to get started"
      />
    </div>
  )
}
