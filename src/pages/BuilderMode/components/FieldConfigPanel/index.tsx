import { ConditionalLogicPanel } from '@/features/builder/ConditionalLogicPanel'
import { fieldRegistry } from '@/features/fields/registry'
import { Input, Show } from '@/shared/components'
import { FieldConfigPanelProps } from './types'

export function FieldConfigPanel({ field, template, onUpdateField, onDeleteField }: FieldConfigPanelProps) {
  const definition = fieldRegistry.get(field.type)
  if (!definition) return null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900">Field Settings</h3>
        <button
          onClick={onDeleteField}
          className="text-sm text-red-600 hover:text-red-700"
        >
          Delete
        </button>
      </div>

      <Input
        label="Label"
        value={field.label}
        onChange={(e) => onUpdateField(field.id, { label: e.target.value })}
      />

      <div className="border-t pt-4">
        <h4 className="mb-3 text-sm font-medium text-gray-700">Configuration</h4>
        <definition.ConfigPanel
          field={field as any}
          onChange={(config) => onUpdateField(field.id, { config } as any)}
          allFields={template.fields}
        />
      </div>

      <Show when={field.type !== 'section-header' && field.type !== 'calculation'}>
        <div className="border-t pt-4">
          <ConditionalLogicPanel
            field={field}
            allFields={template.fields}
            onUpdateConditions={(conditions) => onUpdateField(field.id, { conditions })}
            onUpdateConfig={(config) => onUpdateField(field.id, { config } as any)}
            onUpdateField={(updates) => onUpdateField(field.id, updates)}
          />
        </div>
      </Show>
    </div>
  )
}
