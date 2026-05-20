import { v4 as uuidv4 } from 'uuid'
import { Field, Condition, ConditionEffect } from '@/shared/types'
import { fieldRegistry } from '@/features/fields/registry'
import { Button } from '@/shared/components'

interface ConditionalLogicPanelProps {
  field: Field
  allFields: Field[]
  onUpdateConditions: (conditions: Condition[]) => void
  onUpdateConfig: (config: any) => void
  onUpdateField: (updates: Partial<Field>) => void
}

export function ConditionalLogicPanel({
  field,
  allFields,
  onUpdateConditions,
  onUpdateConfig,
  onUpdateField,
}: ConditionalLogicPanelProps) {
  // Get other fields that can be used as targets (excluding current field and section headers)
  const availableTargetFields = allFields.filter(
    (f) => f.id !== field.id && f.type !== 'section-header' && f.type !== 'calculation'
  )

  const hasRequiredConfig = 'required' in field.config

  const handleAddCondition = () => {
    const newCondition: Condition = {
      id: uuidv4(),
      targetFieldId: availableTargetFields[0]?.id || '',
      operator: 'equals' as any,
      value: '',
      effect: 'show',
    }
    onUpdateConditions([...field.conditions, newCondition])
  }

  const handleRemoveCondition = (conditionId: string) => {
    onUpdateConditions(field.conditions.filter((c) => c.id !== conditionId))
  }

  const handleUpdateCondition = (
    conditionId: string,
    updates: Partial<Condition>
  ) => {
    onUpdateConditions(
      field.conditions.map((c) =>
        c.id === conditionId ? { ...c, ...updates } : c
      )
    )
  }

  if (availableTargetFields.length === 0) {
    return (
      <div className="rounded-md bg-gray-50 p-3">
        <p className="text-sm text-gray-600">
          No other fields available to create conditions. Add more fields to enable conditional logic.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Default States */}
      <div className="rounded-md border border-gray-200 bg-gray-50 p-3 space-y-3">
        <h4 className="text-sm font-medium text-gray-700">Default State</h4>
        <p className="text-xs text-gray-600">
          These settings determine the field's initial state before any conditions are applied.
        </p>

        {/* Default Visibility */}
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={field.defaultVisible !== false}
            onChange={(e) => {
              onUpdateField({ defaultVisible: e.target.checked })
            }}
            className="rounded border-gray-300"
          />
          <span className="text-sm text-gray-700">Visible by default</span>
        </label>

        {/* Default Required (only for fields that support required) */}
        {hasRequiredConfig && (
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={(field.config as any).required || false}
              onChange={(e) => {
                onUpdateConfig({
                  ...field.config,
                  required: e.target.checked,
                })
              }}
              className="rounded border-gray-300"
            />
            <span className="text-sm text-gray-700">Required by default</span>
          </label>
        )}
      </div>

      {/* Conditions */}
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-gray-700">Conditions</h4>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={handleAddCondition}
          disabled={availableTargetFields.length === 0}
        >
          + Add Condition
        </Button>
      </div>

      {field.conditions.length === 0 ? (
        <p className="text-sm text-gray-500">
          No conditions set. This field will always be visible.
        </p>
      ) : (
        <div className="space-y-3">
          {field.conditions.length > 1 && (
            <div className="rounded-md bg-blue-50 p-2 text-xs text-blue-800">
              Multiple conditions are evaluated with AND logic — all must be true for the effect to apply.
            </div>
          )}
          {field.conditions.map((condition, index) => (
            <ConditionEditor
              key={condition.id}
              condition={condition}
              index={index}
              availableTargetFields={availableTargetFields}
              onUpdate={(updates) =>
                handleUpdateCondition(condition.id, updates)
              }
              onRemove={() => handleRemoveCondition(condition.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

interface ConditionEditorProps {
  condition: Condition
  index: number
  availableTargetFields: Field[]
  onUpdate: (updates: Partial<Condition>) => void
  onRemove: () => void
}

function ConditionEditor({
  condition,
  index,
  availableTargetFields,
  onUpdate,
  onRemove,
}: ConditionEditorProps) {
  const targetField = availableTargetFields.find(
    (f) => f.id === condition.targetFieldId
  )

  const targetFieldDefinition = targetField
    ? fieldRegistry.get(targetField.type)
    : null

  const availableOperators = targetFieldDefinition
    ? targetFieldDefinition.supportedOperators
    : []

  // When target field changes, reset operator to first available
  const handleTargetFieldChange = (newTargetFieldId: string) => {
    const newTargetField = availableTargetFields.find(
      (f) => f.id === newTargetFieldId
    )
    const newDefinition = newTargetField
      ? fieldRegistry.get(newTargetField.type)
      : null
    const newOperator =
      newDefinition && newDefinition.supportedOperators.length > 0
        ? newDefinition.supportedOperators[0]
        : 'equals'

    onUpdate({
      targetFieldId: newTargetFieldId,
      operator: newOperator as any,
      value: '',
    })
  }

  return (
    <div className="rounded-md border border-gray-200 bg-white p-3 space-y-3">
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium text-gray-500">
          Condition {index + 1}
        </span>
        <button
          type="button"
          onClick={onRemove}
          className="text-xs text-red-600 hover:text-red-700"
        >
          Remove
        </button>
      </div>

      {/* Target Field Selection */}
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          When field
        </label>
        <select
          value={condition.targetFieldId}
          onChange={(e) => handleTargetFieldChange(e.target.value)}
          className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          {availableTargetFields.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label} ({f.type})
            </option>
          ))}
        </select>
      </div>

      {/* Operator Selection */}
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Operator
        </label>
        <select
          value={condition.operator}
          onChange={(e) => onUpdate({ operator: e.target.value as any })}
          className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          {availableOperators.map((op) => (
            <option key={op} value={op}>
              {formatOperatorLabel(op)}
            </option>
          ))}
        </select>
      </div>

      {/* Value Input */}
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Value
        </label>
        {renderValueInput(
          targetField,
          condition.operator,
          condition.value,
          (newValue) => onUpdate({ value: newValue })
        )}
      </div>

      {/* Effect Selection */}
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Then
        </label>
        <select
          value={condition.effect}
          onChange={(e) =>
            onUpdate({ effect: e.target.value as ConditionEffect })
          }
          className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="show">Show this field</option>
          <option value="hide">Hide this field</option>
          <option value="require">Make this field required</option>
          <option value="unrequire">Make this field optional</option>
        </select>
      </div>
    </div>
  )
}

function formatOperatorLabel(operator: string): string {
  const labels: Record<string, string> = {
    equals: 'equals',
    notEquals: 'not equals',
    contains: 'contains',
    greaterThan: 'greater than',
    lessThan: 'less than',
    withinRange: 'within range',
    containsAny: 'contains any of',
    containsAll: 'contains all of',
    containsNone: 'contains none of',
    before: 'before',
    after: 'after',
  }
  return labels[operator] || operator
}

function renderValueInput(
  targetField: Field | undefined,
  operator: string,
  currentValue: unknown,
  onChange: (value: unknown) => void
) {
  if (!targetField) {
    return (
      <input
        type="text"
        value={String(currentValue || '')}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      />
    )
  }

  // Special case: withinRange for number fields
  if (targetField.type === 'number' && operator === 'withinRange') {
    const rangeValue =
      typeof currentValue === 'string'
        ? currentValue
        : typeof currentValue === 'object' && currentValue !== null
        ? `${(currentValue as any).min || ''},${(currentValue as any).max || ''}`
        : ','

    return (
      <input
        type="text"
        value={rangeValue}
        onChange={(e) => onChange(e.target.value)}
        placeholder="min,max (e.g., 10,20)"
        className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      />
    )
  }

  // Single-select: dropdown
  if (targetField.type === 'single-select') {
    return (
      <select
        value={String(currentValue || '')}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      >
        <option value="">Select a value...</option>
        {targetField.config.options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    )
  }

  // Multi-select: comma-separated or checkboxes
  if (targetField.type === 'multi-select') {
    const selectedValues = Array.isArray(currentValue)
      ? currentValue
      : typeof currentValue === 'string'
      ? currentValue.split(',').map((v) => v.trim())
      : []

    return (
      <div className="space-y-1 max-h-32 overflow-y-auto border border-gray-300 rounded-md p-2">
        {targetField.config.options.map((opt) => (
          <label key={opt} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={selectedValues.includes(opt)}
              onChange={(e) => {
                const newValues = e.target.checked
                  ? [...selectedValues, opt]
                  : selectedValues.filter((v) => v !== opt)
                onChange(newValues)
              }}
            />
            {opt}
          </label>
        ))}
      </div>
    )
  }

  // Number field
  if (targetField.type === 'number') {
    return (
      <input
        type="number"
        value={currentValue !== null && currentValue !== undefined ? String(currentValue) : ''}
        onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
        className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      />
    )
  }

  // Date field
  if (targetField.type === 'date') {
    return (
      <input
        type="date"
        value={String(currentValue || '')}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      />
    )
  }

  // Default: text input
  return (
    <input
      type="text"
      value={String(currentValue || '')}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
    />
  )
}
