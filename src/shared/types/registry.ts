import { Control } from 'react-hook-form'
import { Field, FieldType, ConditionOperator } from './field'

export type FieldCategory = 'input' | 'layout' | 'logic'

export type FieldDefinition<T extends Field = Field> = {
  type: FieldType
  label: string
  icon: React.ComponentType<{ className?: string }>
  category: FieldCategory

  defaultConfig: T['config']

  // Builder components
  BuilderPreview: React.ComponentType<{ field: T }>
  ConfigPanel: React.ComponentType<{
    field: T
    onChange: (config: T['config']) => void
    allFields?: Field[]
  }>

  // Fill component
  FillComponent: React.ComponentType<{
    field: T
    control?: Control<any>
    isVisible?: boolean
  }>

  // Validation - returns error message or null if valid
  validate: (
    value: unknown,
    field: T,
    isRequired: boolean
  ) => string | null

  // Condition support
  supportedOperators: readonly ConditionOperator[]
  evaluateCondition: (
    fieldValue: unknown,
    operator: ConditionOperator,
    compareValue: unknown
  ) => boolean
}
