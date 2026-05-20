import { CloseIcon } from '@/shared/components'
import { FieldConfigPanel } from '../FieldConfigPanel'
import { MobileConfigModalProps } from './types'

export function MobileConfigModal({
  isOpen,
  selectedField,
  template,
  onClose,
  onUpdateField,
  onDeleteField,
}: MobileConfigModalProps) {
  if (!isOpen || !selectedField || !template) return null

  return (
    <div
      className="xl:hidden fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end"
      onClick={onClose}
    >
      <div
        className="bg-white w-full rounded-t-2xl max-h-[85vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-semibold">Field Settings</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <CloseIcon />
          </button>
        </div>
        <div className="overflow-y-auto p-4">
          <FieldConfigPanel
            field={selectedField}
            template={template}
            onUpdateField={onUpdateField}
            onDeleteField={onDeleteField}
          />
        </div>
      </div>
    </div>
  )
}
