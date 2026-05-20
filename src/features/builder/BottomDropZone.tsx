import { useDroppable } from '@dnd-kit/core'

export function BottomDropZone() {
  const { setNodeRef, isOver } = useDroppable({
    id: 'bottom-drop-zone',
  })

  return (
    <div
      ref={setNodeRef}
      className={`mt-4 min-h-[100px] rounded-lg border-2 border-dashed transition-colors ${
        isOver ? 'border-blue-500 bg-blue-50' : 'border-transparent'
      }`}
    >
      {isOver && (
        <div className="flex items-center justify-center h-full text-sm text-blue-600">
          Drop here to move to bottom
        </div>
      )}
    </div>
  )
}
