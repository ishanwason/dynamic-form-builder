import { Controller } from 'react-hook-form'
import { DateField, FieldDefinition } from '@/shared/types'
import { Input } from '@/shared/components'
import { isEmpty } from '@/shared/utils/validation'

function DateIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  )
}

export const dateFieldDefinition: FieldDefinition<DateField> = {
  type: 'date',
  label: 'Date',
  icon: DateIcon,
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
      <Input type="date" disabled />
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
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={field.config.prefillToday || false}
          onChange={(e) => onChange({ ...field.config, prefillToday: e.target.checked })}
          className="h-4 w-4 rounded border-gray-300"
        />
        <label className="text-sm">Prefill today's date</label>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">Min Date</label>
        <input
          type="date"
          value={field.config.minDate || ''}
          onChange={(e) => onChange({ ...field.config, minDate: e.target.value || undefined })}
          className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">Max Date</label>
        <input
          type="date"
          value={field.config.maxDate || ''}
          onChange={(e) => onChange({ ...field.config, maxDate: e.target.value || undefined })}
          className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />
      </div>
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
            type="date"
            min={field.config.minDate}
            max={field.config.maxDate}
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

    const dateValue = new Date(value as string)

    // Check min date
    if (field.config.minDate) {
      const minDate = new Date(field.config.minDate)
      if (dateValue < minDate) {
        return `Date must be on or after ${field.config.minDate}`
      }
    }

    // Check max date
    if (field.config.maxDate) {
      const maxDate = new Date(field.config.maxDate)
      if (dateValue > maxDate) {
        return `Date must be on or before ${field.config.maxDate}`
      }
    }

    return null
  },

  supportedOperators: ['equals', 'before', 'after'] as const,

  evaluateCondition: (value, op, compare) => {
    const val = new Date(value as string)
    const cmp = new Date(compare as string)
    if (isNaN(val.getTime()) || isNaN(cmp.getTime())) return false

    if (op === 'equals') return val.toDateString() === cmp.toDateString()
    if (op === 'before') return val < cmp
    if (op === 'after') return val > cmp
    return false
  },
}
