// Base field type
export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'date'
  | 'single-select'
  | 'multi-select'
  | 'file-upload'
  | 'section-header'
  | 'calculation'

// Condition operators
export type TextOperator = 'equals' | 'notEquals' | 'contains'
export type NumberOperator = 'equals' | 'greaterThan' | 'lessThan' | 'withinRange'
export type SelectOperator = 'equals' | 'notEquals'
export type MultiSelectOperator = 'containsAny' | 'containsAll' | 'containsNone'
export type DateOperator = 'equals' | 'before' | 'after'

export type ConditionOperator =
  | TextOperator
  | NumberOperator
  | SelectOperator
  | MultiSelectOperator
  | DateOperator

export type ConditionEffect = 'show' | 'hide' | 'require' | 'unrequire'

export type Condition = {
  id: string
  targetFieldId: string
  operator: ConditionOperator
  value: unknown
  effect: ConditionEffect
}

// Base field
type BaseField = {
  id: string
  type: FieldType
  label: string
  position: number
  conditions: Condition[]
  defaultVisible?: boolean // Default visibility state before conditions are applied
}

// Field configs
export type ValidationPattern = 'none' | 'email' | 'phone' | 'url' | 'alphabets' | 'alphanumeric' | 'custom'

export type TextField = BaseField & {
  type: 'text'
  config: {
    placeholder?: string
    required: boolean
    minLength?: number
    maxLength?: number
    prefix?: string
    suffix?: string
    validationPattern?: ValidationPattern
    customRegex?: string
    validationMessage?: string
  }
}

export type TextareaField = BaseField & {
  type: 'textarea'
  config: {
    placeholder?: string
    required: boolean
    minLength?: number
    maxLength?: number
    rows?: number
  }
}

export type NumberField = BaseField & {
  type: 'number'
  config: {
    required: boolean
    min?: number
    max?: number
    decimalPlaces?: number
    prefix?: string
    suffix?: string
  }
}

export type DateField = BaseField & {
  type: 'date'
  config: {
    required: boolean
    prefillToday?: boolean
    minDate?: string
    maxDate?: string
  }
}

export type SelectDisplayVariant = 'radio' | 'dropdown' | 'tiles'

export type SingleSelectField = BaseField & {
  type: 'single-select'
  config: {
    required: boolean
    options: string[]
    displayVariant: SelectDisplayVariant
  }
}

export type MultiSelectField = BaseField & {
  type: 'multi-select'
  config: {
    required: boolean
    options: string[]
    minSelections?: number
    maxSelections?: number
  }
}

export type FileUploadField = BaseField & {
  type: 'file-upload'
  config: {
    required: boolean
    allowedFileTypes?: string
    maxFiles?: number
  }
}

export type SectionSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

export type SectionHeaderField = BaseField & {
  type: 'section-header'
  config: {
    size: SectionSize
  }
}

export type AggregationType = 'sum' | 'avg' | 'min' | 'max'

export type CalculationField = BaseField & {
  type: 'calculation'
  config: {
    sourceFields: string[]
    aggregation: AggregationType
    decimalPlaces: number
  }
}

// Discriminated union
export type Field =
  | TextField
  | TextareaField
  | NumberField
  | DateField
  | SingleSelectField
  | MultiSelectField
  | FileUploadField
  | SectionHeaderField
  | CalculationField
