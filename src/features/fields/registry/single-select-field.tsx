import { Controller } from 'react-hook-form'
import { SingleSelectField, FieldDefinition, SelectDisplayVariant } from '@/shared/types'
import { isEmpty } from '@/shared/utils/validation'

function SelectIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    </svg>
  )
}

export const singleSelectFieldDefinition: FieldDefinition<SingleSelectField> = {
  type: 'single-select',
  label: 'Single Select',
  icon: SelectIcon,
  category: 'input',

  defaultConfig: {
    required: false,
    options: ['Option 1', 'Option 2', 'Option 3'],
    displayVariant: 'dropdown',
  },

  BuilderPreview: ({ field }) => (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-700">{field.label}</span>
        {field.config.required && <span className="text-red-500">*</span>}
      </div>
      {field.config.displayVariant === 'dropdown' ? (
        <select className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" disabled>
          <option>Select an option</option>
          {field.config.options.map((opt, i) => (
            <option key={i}>{opt}</option>
          ))}
        </select>
      ) : field.config.displayVariant === 'tiles' ? (
        <div className="flex flex-wrap gap-2">
          {field.config.options.map((opt, i) => (
            <div
              key={i}
              className="rounded-lg border-2 border-gray-300 bg-white px-4 py-3 text-sm hover:border-blue-500 cursor-pointer"
            >
              {opt}
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {field.config.options.map((opt, i) => (
            <label key={i} className="flex items-center gap-2">
              <input type="radio" disabled className="h-4 w-4" />
              <span className="text-sm">{opt}</span>
            </label>
          ))}
        </div>
      )}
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
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">Display Style</label>
        <select
          value={field.config.displayVariant}
          onChange={(e) => onChange({ ...field.config, displayVariant: e.target.value as SelectDisplayVariant })}
          className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="dropdown">Dropdown</option>
          <option value="radio">Radio</option>
          <option value="tiles">Tiles</option>
        </select>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">Options</label>
        {field.config.options.map((opt, i) => (
          <div key={i} className="mb-2 flex gap-2">
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => {
                  if (i === 0) return
                  const newOpts = [...field.config.options]
                  ;[newOpts[i - 1], newOpts[i]] = [newOpts[i], newOpts[i - 1]]
                  onChange({ ...field.config, options: newOpts })
                }}
                disabled={i === 0}
                className="px-2 text-gray-600 hover:bg-gray-100 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                title="Move up"
              >
                ▲
              </button>
              <button
                type="button"
                onClick={() => {
                  if (i === field.config.options.length - 1) return
                  const newOpts = [...field.config.options]
                  ;[newOpts[i], newOpts[i + 1]] = [newOpts[i + 1], newOpts[i]]
                  onChange({ ...field.config, options: newOpts })
                }}
                disabled={i === field.config.options.length - 1}
                className="px-2 text-gray-600 hover:bg-gray-100 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                title="Move down"
              >
                ▼
              </button>
            </div>
            <input
              type="text"
              value={opt}
              onChange={(e) => {
                const newOpts = [...field.config.options]
                newOpts[i] = e.target.value
                onChange({ ...field.config, options: newOpts })
              }}
              className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => {
                const newOpts = field.config.options.filter((_, idx) => idx !== i)
                onChange({ ...field.config, options: newOpts })
              }}
              className="px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => onChange({ ...field.config, options: [...field.config.options, `Option ${field.config.options.length + 1}`] })}
          className="text-sm text-blue-600 hover:underline"
        >
          + Add Option
        </button>
      </div>
    </div>
  ),

  FillComponent: ({ field, control }) => {
    if (!control) return null
    return (
      <Controller
        name={field.id}
        control={control}
        render={({ field: formField }) => {
          if (field.config.displayVariant === 'dropdown') {
            return (
              <select {...formField} className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
                <option value="">Select an option</option>
                {field.config.options.map((opt, i) => (
                  <option key={i} value={opt}>{opt}</option>
                ))}
              </select>
            )
          }

          if (field.config.displayVariant === 'tiles') {
            return (
              <div className="flex flex-wrap gap-2">
                {field.config.options.map((opt, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => formField.onChange(opt)}
                    className={`rounded-lg border-2 px-4 py-3 text-sm transition-colors ${
                      formField.value === opt
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-300 bg-white hover:border-blue-300'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )
          }

          return (
            <div className="space-y-2">
              {field.config.options.map((opt, i) => (
                <label key={i} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value={opt}
                    checked={formField.value === opt}
                    onChange={() => formField.onChange(opt)}
                    className="h-4 w-4"
                  />
                  <span className="text-sm">{opt}</span>
                </label>
              ))}
            </div>
          )
        }}
      />
    )
  },

  validate: (value, field, isRequired) => {
    if (isRequired && isEmpty(value)) {
      return 'This field is required'
    }
    return null
  },

  supportedOperators: ['equals', 'notEquals'] as const,

  evaluateCondition: (value, op, compare) => {
    const val = String(value || '')
    const cmp = String(compare || '')
    if (op === 'equals') return val === cmp
    if (op === 'notEquals') return val !== cmp
    return false
  },
}
