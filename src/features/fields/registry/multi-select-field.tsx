import { Controller } from 'react-hook-form'
import { MultiSelectField, FieldDefinition } from '@/shared/types'
import { validateArrayMin } from '@/shared/utils/validation'

function MultiSelectIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
    </svg>
  )
}

export const multiSelectFieldDefinition: FieldDefinition<MultiSelectField> = {
  type: 'multi-select',
  label: 'Multi Select',
  icon: MultiSelectIcon,
  category: 'input',

  defaultConfig: {
    required: false,
    options: ['Option 1', 'Option 2', 'Option 3'],
  },

  BuilderPreview: ({ field }) => (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-700">{field.label}</span>
        {field.config.required && <span className="text-red-500">*</span>}
      </div>
      <div className="space-y-2">
        {field.config.options.map((opt, i) => (
          <label key={i} className="flex items-center gap-2">
            <input type="checkbox" disabled className="h-4 w-4" />
            <span className="text-sm">{opt}</span>
          </label>
        ))}
      </div>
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
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">Min Selections</label>
        <input
          type="number"
          value={field.config.minSelections ?? ''}
          onChange={(e) => onChange({ ...field.config, minSelections: e.target.value === '' ? undefined : Number(e.target.value) })}
          className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          min={0}
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">Max Selections</label>
        <input
          type="number"
          value={field.config.maxSelections ?? ''}
          onChange={(e) => onChange({ ...field.config, maxSelections: e.target.value === '' ? undefined : Number(e.target.value) })}
          className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          min={1}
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
        render={({ field: formField }) => {
          const current = formField.value || []
          const maxReached = field.config.maxSelections !== undefined && current.length >= field.config.maxSelections

          return (
            <div className="space-y-2">
              {field.config.options.map((opt, i) => {
                const isChecked = current.includes(opt)
                const isDisabled = maxReached && !isChecked

                return (
                  <label key={i} className={`flex items-center gap-2 ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
                    <input
                      type="checkbox"
                      value={opt}
                      checked={isChecked}
                      disabled={isDisabled}
                      onChange={(e) => {
                        const newValue = e.target.checked
                          ? [...current, opt]
                          : current.filter((v: string) => v !== opt)
                        formField.onChange(newValue)
                      }}
                      className="h-4 w-4 rounded border-gray-300"
                    />
                    <span className="text-sm">{opt}</span>
                  </label>
                )
              })}
              {maxReached && (
                <p className="text-xs text-gray-500">Maximum selections reached</p>
              )}
            </div>
          )
        }}
      />
    )
  },

  validate: (value, field, isRequired) => {
    const arrayValue = Array.isArray(value) ? value : []

    // Check required
    if (isRequired && arrayValue.length === 0) {
      return 'Select at least one option'
    }

    // Check min selections
    if (field.config.minSelections !== undefined && arrayValue.length < field.config.minSelections) {
      return `Select at least ${field.config.minSelections} ${field.config.minSelections === 1 ? 'option' : 'options'}`
    }

    // Check max selections
    if (field.config.maxSelections !== undefined && arrayValue.length > field.config.maxSelections) {
      return `Select at most ${field.config.maxSelections} ${field.config.maxSelections === 1 ? 'option' : 'options'}`
    }

    return null
  },

  supportedOperators: ['containsAny', 'containsAll', 'containsNone'] as const,

  evaluateCondition: (value, op, compare) => {
    const val = Array.isArray(value) ? value : []
    const cmp = Array.isArray(compare) ? compare : [compare]

    if (op === 'containsAny') return cmp.some(c => val.includes(c))
    if (op === 'containsAll') return cmp.every(c => val.includes(c))
    if (op === 'containsNone') return !cmp.some(c => val.includes(c))
    return false
  },
}
