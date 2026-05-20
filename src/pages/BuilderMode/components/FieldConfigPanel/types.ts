import { Field, Template } from '@/shared/types'

export type FieldConfigPanelProps = {
  field: Field
  template: Template
  onUpdateField: (fieldId: string, updates: Partial<Field>) => void
  onDeleteField: () => void
}
