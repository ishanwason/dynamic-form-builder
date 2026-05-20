import { Controller } from 'react-hook-form'
import { TextField, FieldDefinition, ValidationPattern } from '@/shared/types'
import { Input } from '@/shared/components'
import {
  isEmpty,
  validateEmail,
  validateUrl,
  validatePhone,
  validateRegex,
  validateMinLength,
  validateMaxLength,
} from '@/shared/utils/validation'

// Icon component
function TextIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
    </svg>
  )
}

export const textFieldDefinition: FieldDefinition<TextField> = {
  type: 'text',
  label: 'Single Line Text',
  icon: TextIcon,
  category: 'input',

  defaultConfig: {
    placeholder: '',
    required: false,
    validationPattern: 'none',
  },

  BuilderPreview: ({ field }) => (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-700">{field.label}</span>
        {field.config.required && <span className="text-red-500">*</span>}
      </div>
      <Input
        placeholder={field.config.placeholder}
        prefix={field.config.prefix}
        suffix={field.config.suffix}
        disabled
      />
    </div>
  ),

  ConfigPanel: ({ field, onChange }) => (
    <div className="space-y-4">
      <Input
        label="Placeholder"
        value={field.config.placeholder || ''}
        onChange={(e) => onChange({ ...field.config, placeholder: e.target.value })}
      />
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={field.config.required}
          onChange={(e) => onChange({ ...field.config, required: e.target.checked })}
          className="h-4 w-4 rounded border-gray-300"
        />
        <label className="text-sm">Required</label>
      </div>

      {/* Validation Pattern */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">Validation Pattern</label>
        <select
          value={field.config.validationPattern || 'none'}
          onChange={(e) => onChange({ ...field.config, validationPattern: e.target.value as ValidationPattern })}
          className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="none">None</option>
          <option value="email">Email</option>
          <option value="phone">Phone Number</option>
          <option value="url">URL</option>
          <option value="alphabets">Alphabets Only</option>
          <option value="alphanumeric">Alphanumeric</option>
          <option value="custom">Custom Regex</option>
        </select>
      </div>

      {/* Custom Regex Input */}
      {field.config.validationPattern === 'custom' && (
        <>
          <Input
            label="Custom Regex Pattern"
            value={field.config.customRegex || ''}
            onChange={(e) => onChange({ ...field.config, customRegex: e.target.value })}
            placeholder="^[A-Z]{2}\d{4}$"
          />
          <Input
            label="Error Message"
            value={field.config.validationMessage || ''}
            onChange={(e) => onChange({ ...field.config, validationMessage: e.target.value })}
            placeholder="Invalid format"
          />
        </>
      )}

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
        label="Min Length"
        type="number"
        value={field.config.minLength ?? ''}
        onChange={(e) =>
          onChange({
            ...field.config,
            minLength: e.target.value === '' ? undefined : Number(e.target.value),
          })
        }
      />
      <Input
        label="Max Length"
        type="number"
        value={field.config.maxLength ?? ''}
        onChange={(e) =>
          onChange({
            ...field.config,
            maxLength: e.target.value === '' ? undefined : Number(e.target.value),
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
            placeholder={field.config.placeholder}
            prefix={field.config.prefix}
            suffix={field.config.suffix}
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

    // Apply validation pattern
    const pattern = field.config.validationPattern || 'none'

    if (pattern === 'email') {
      const error = validateEmail(strValue)
      if (error) return error
    } else if (pattern === 'phone') {
      const error = validatePhone(strValue)
      if (error) return error
    } else if (pattern === 'url') {
      const error = validateUrl(strValue)
      if (error) return error
    } else if (pattern === 'alphabets') {
      const error = validateRegex(strValue, '^[a-zA-Z\\s]+$', 'Only alphabets and spaces are allowed')
      if (error) return error
    } else if (pattern === 'alphanumeric') {
      const error = validateRegex(strValue, '^[a-zA-Z0-9]+$', 'Only letters and numbers are allowed')
      if (error) return error
    } else if (pattern === 'custom' && field.config.customRegex) {
      const error = validateRegex(
        strValue,
        field.config.customRegex,
        field.config.validationMessage || 'Invalid format'
      )
      if (error) return error
    }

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

    switch (op) {
      case 'equals':
        return val === cmp
      case 'notEquals':
        return val !== cmp
      case 'contains':
        return val.includes(cmp)
      default:
        return false
    }
  },
}
