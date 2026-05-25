import { useMemo, useEffect } from 'react'
import { useWatch, Controller } from 'react-hook-form'
import { CalculationField, FieldDefinition, AggregationType } from '@/shared/types'
import { Input } from '@/shared/components'

function CalculatorIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
    </svg>
  )
}

export const calculationFieldDefinition: FieldDefinition<CalculationField> = {
  type: 'calculation',
  label: 'Calculation',
  icon: CalculatorIcon,
  category: 'logic',

  defaultConfig: {
    sourceFields: [],
    aggregation: 'sum',
    decimalPlaces: 2,
  },

  BuilderPreview: ({ field }) => (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-700">{field.label}</span>
        <span className="text-xs text-gray-500">(calculated)</span>
      </div>
      <Input
        value={`${field.config.aggregation.toUpperCase()} of ${field.config.sourceFields.length} fields`}
        disabled
      />
    </div>
  ),

  ConfigPanel: ({ field, onChange, allFields }) => {
    // Get all number fields except this calculation field and other calculation fields
    const numberFields = allFields?.filter(
      f => f.type === 'number' && f.id !== field.id
    ) || []

    return (
      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">Source Fields</label>
          {numberFields.length === 0 ? (
            <p className="text-sm text-gray-500">No number fields available. Add number fields to the form first.</p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-300 rounded-lg p-2">
              {numberFields.map(f => (
                <label key={f.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={field.config.sourceFields.includes(f.id)}
                    onChange={(e) => {
                      const newSources = e.target.checked
                        ? [...field.config.sourceFields, f.id]
                        : field.config.sourceFields.filter(id => id !== f.id)
                      onChange({ ...field.config, sourceFields: newSources })
                    }}
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  <span className="text-sm">{f.label}</span>
                </label>
              ))}
            </div>
          )}
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">Aggregation Type</label>
          <select
            value={field.config.aggregation}
            onChange={(e) => onChange({ ...field.config, aggregation: e.target.value as AggregationType })}
            className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="sum">Sum</option>
            <option value="avg">Average</option>
            <option value="min">Minimum</option>
            <option value="max">Maximum</option>
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">Decimal Places</label>
          <input
            type="number"
            value={field.config.decimalPlaces}
            onChange={(e) => onChange({ ...field.config, decimalPlaces: Math.max(0, Math.min(10, Number(e.target.value))) })}
            className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            min={0}
            max={10}
          />
        </div>
      </div>
    )
  },

  FillComponent: ({ field, control }) => {
    if (!control) return null

    const formValues = useWatch({ control }) || {}

    const calculatedValue = useMemo(() => {
      const values = field.config.sourceFields
        .map(fieldId => Number(formValues[fieldId]) || 0)
        .filter(v => !isNaN(v))

      if (values.length === 0) return null

      let result: number
      switch (field.config.aggregation) {
        case 'sum':
          result = values.reduce((a, b) => a + b, 0)
          break
        case 'avg':
          result = values.reduce((a, b) => a + b, 0) / values.length
          break
        case 'min':
          result = Math.min(...values)
          break
        case 'max':
          result = Math.max(...values)
          break
        default:
          return null
      }

      return result.toFixed(field.config.decimalPlaces)
    }, [field, formValues])

    return (
      <Controller
        name={field.id}
        control={control}
        defaultValue={calculatedValue}
        render={({ field: formField }) => {
          // eslint-disable-next-line react-hooks/rules-of-hooks
          useEffect(() => {
            // Sync calculated value to form state whenever it changes
            if (formField.value !== calculatedValue) {
              formField.onChange(calculatedValue)
            }
          }, [calculatedValue, formField])

          return (
            <Input
              value={calculatedValue ?? '—'}
              disabled
              readOnly
            />
          )
        }}
      />
    )
  },

  validate: () => null,

  supportedOperators: [] as const,

  evaluateCondition: () => false,
}
