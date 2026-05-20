import { Controller } from 'react-hook-form'
import { TextareaField, FieldDefinition } from '@/shared/types'
import { Textarea } from '@/shared/components/Textarea'
import { isEmpty, validateMinLength, validateMaxLength } from '@/shared/utils/validation'

function TextareaIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  )
}

export const textareaFieldDefinition: FieldDefinition<TextareaField> = {
  type: 'textarea',
  label: 'Multi-line Text',
  icon: TextareaIcon,
  category: 'input',

  defaultConfig: {
    placeholder: '',
    required: false,
    rows: 4,
  },

  BuilderPreview: ({ field }) => (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-700">{field.label}</span>
        {field.config.required && <span className="text-red-500">*</span>}
      </div>
      <Textarea
        placeholder={field.config.placeholder}
        rows={field.config.rows}
        disabled
      />
    </div>
  ),

  ConfigPanel: ({ field, onChange }) => (
    <div className="space-y-4">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">Placeholder</label>
        <input
          type="text"
          value={field.config.placeholder || ''}
          onChange={(e) => onChange({ ...field.config, placeholder: e.target.value })}
          className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />
      </div>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={field.config.required}
          onChange={(e) => onChange({ ...field.config, required: e.target.checked })}
          className="h-4 w-4 rounded border-gray-300"
        />
        <label className="text-sm">Required</label>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">Rows</label>
        <input
          type="number"
          value={field.config.rows || 4}
          onChange={(e) => onChange({ ...field.config, rows: Number(e.target.value) })}
          className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">Min Length</label>
        <input
          type="number"
          value={field.config.minLength ?? ''}
          onChange={(e) => onChange({ ...field.config, minLength: e.target.value === '' ? undefined : Number(e.target.value) })}
          className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">Max Length</label>
        <input
          type="number"
          value={field.config.maxLength ?? ''}
          onChange={(e) => onChange({ ...field.config, maxLength: e.target.value === '' ? undefined : Number(e.target.value) })}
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
          <Textarea
            {...formField}
            placeholder={field.config.placeholder}
            rows={field.config.rows}
          />
        )}
      />
    )
  },

  validate: (value, field, isRequired) => {
    const strValue = String(value || '')

    // Check required
    if (isRequired && isEmpty(value)) {
      return 'This field is required'
    }

    // If empty and not required, valid
    if (isEmpty(value)) return null

    // Check min/max length
    if (field.config.minLength) {
      const error = validateMinLength(strValue, field.config.minLength)
      if (error) return error
    }

    if (field.config.maxLength) {
      const error = validateMaxLength(strValue, field.config.maxLength)
      if (error) return error
    }

    return null
  },

  supportedOperators: ['equals', 'notEquals', 'contains'] as const,

  evaluateCondition: (value, op, compare) => {
    const val = String(value || '')
    const cmp = String(compare || '')
    if (op === 'equals') return val === cmp
    if (op === 'notEquals') return val !== cmp
    if (op === 'contains') return val.includes(cmp)
    return false
  },
}
