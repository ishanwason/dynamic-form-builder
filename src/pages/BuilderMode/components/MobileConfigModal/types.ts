import { Field, Template } from '@/shared/types'

export type MobileConfigModalProps = {
  isOpen: boolean
  selectedField: Field | null
  template: Template | null
  onClose: () => void
  onUpdateField: (fieldId: string, updates: Partial<Field>) => void
  onDeleteField: () => void
}
