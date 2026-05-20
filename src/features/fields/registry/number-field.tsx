import { Controller } from 'react-hook-form'
import { NumberField, FieldDefinition } from '@/shared/types'
import { Input } from '@/shared/components'
import { isEmpty, validateNumber, validateMin, validateMax } from '@/shared/utils/validation'

function NumberIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
    </svg>
  )
}

export const numberFieldDefinition: FieldDefinition<NumberField> = {
  type: 'number',
  label: 'Number',
  icon: NumberIcon,
  category: 'input',

  defaultConfig: {
    required: false,
  },

  BuilderPreview: ({ field }) => (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-700">{field.label}</span>
        {field.config.required && <span className="text-red-500">*</span>}
      </div>
      <Input
        type="number"
        prefix={field.config.prefix}
        suffix={field.config.suffix}
        disabled
      />
    </div>
  ),

  ConfigPanel: ({ field, onChange }) => (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={field.config.required}
          onChange={(e) => onChange({ ...field.config, required: e.target.checked })}
          className="h-4 w-4 rounded border-gray-300"
        />
        <label className="text-sm">Required</label>
      </div>
      <Input
        label="Prefix"
        value={field.config.prefix || ''}
        onChange={(e) => onChange({ ...field.config, prefix: e.target.value })}
      />
      <Input
        label="Suffix"
        value={field.config.suffix || ''}
        onChange={(e) => onChange({ ...field.config, suffix: e.target.value })}
      />
      <Input
        label="Min Value"
        type="number"
        value={field.config.min ?? ''}
        onChange={(e) =>
          onChange({ ...field.config, min: e.target.value === '' ? undefined : Number(e.target.value) })
        }
      />
      <Input
        label="Max Value"
        type="number"
        value={field.config.max ?? ''}
        onChange={(e) =>
          onChange({ ...field.config, max: e.target.value === '' ? undefined : Number(e.target.value) })
        }
      />
      <Input
        label="Decimal Places"
        type="number"
        min={0}
        max={10}
        value={field.config.decimalPlaces ?? ''}
        onChange={(e) =>
          onChange({
            ...field.config,
            decimalPlaces: e.target.value === '' ? undefined : Math.max(0, Number(e.target.value)),
          })
        }
      />
    </div>
  ),

  FillComponent: ({ field, control }) => {
    if (!control) return null
    return (
      <Controller
        name={field.id}
        control={control}
        render={({ field: formField }) => (
          <Input
            {...formField}
            type="number"
            min={field.config.min}
            max={field.config.max}
            step={
              field.config.decimalPlaces && field.config.decimalPlaces > 0
                ? `0.${'0'.repeat(Math.max(0, field.config.decimalPlaces - 1))}1`
                : '1'
            }
            prefix={field.config.prefix}
            suffix={field.config.suffix}
          />
        )}
      />
    )
  },

  validate: (value, field, isRequired) => {
    // Check required
    if (isRequired && isEmpty(value)) {
      return 'This field is required'
    }

    // If empty and not required, valid
    if (isEmpty(value)) return null

    // Validate number
    const error = validateNumber(value)
    if (error) return error

    const num = Number(value)

    // Check min/max
    if (field.config.min !== undefined) {
      const minError = validateMin(num, field.config.min)
      if (minError) return minError
    }

    if (field.config.max !== undefined) {
      const maxError = validateMax(num, field.config.max)
      if (maxError) return maxError
    }

    return null
  },

  supportedOperators: ['equals', 'greaterThan', 'lessThan', 'withinRange'] as const,

  evaluateCondition: (value, op, compare) => {
    const val = Number(value)

    if (isNaN(val)) return false

    switch (op) {
      case 'equals': {
        const cmp = Number(compare)
        return !isNaN(cmp) && val === cmp
      }
      case 'greaterThan': {
        const cmp = Number(compare)
        return !isNaN(cmp) && val > cmp
      }
      case 'lessThan': {
        const cmp = Number(compare)
        return !isNaN(cmp) && val < cmp
      }
      case 'withinRange': {
        // Compare should be an object with min and max, or a string like "10,20"
        if (typeof compare === 'string') {
          const [min, max] = compare.split(',').map(Number)
          return !isNaN(min) && !isNaN(max) && val >= min && val <= max
        }
        if (typeof compare === 'object' && compare !== null && 'min' in compare && 'max' in compare) {
          const minNum = Number(compare.min)
          const maxNum = Number(compare.max)
          return !isNaN(minNum) && !isNaN(maxNum) && val >= minNum && val <= maxNum
        }
        return false
      }
      default:
        return false
    }
  },
}
