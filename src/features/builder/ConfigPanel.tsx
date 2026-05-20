import { useStore } from '@/shared/store'
import { fieldRegistry } from '@/features/fields/registry'
import { EmptyState, Input } from '@/shared/components'

export function ConfigPanel() {
  const selectedFieldId = useStore((state) => state.selectedFieldId)
  const template = useStore((state) => state.getActiveTemplate())
  const updateField = useStore((state) => state.updateField)

  if (!selectedFieldId || !template) {
    return (
      <aside className="w-[320px] border-l bg-gray-50 p-4">
        <EmptyState
          icon={
            <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
          title="No field selected"
          description="Select a field to edit its configuration"
        />
      </aside>
    )
  }

  const field = template.fields.find((f) => f.id === selectedFieldId)
  if (!field) return null

  const definition = fieldRegistry.get(field.type)
  if (!definition) return null

  return (
    <aside className="w-[320px] border-l bg-gray-50 p-4 overflow-y-auto">
      <h3 className="mb-4 text-sm font-semibold text-gray-900">Field Settings</h3>

      <div className="space-y-6">
        {/* Label */}
        <Input
          label="Label"
          value={field.label}
          onChange={(e) => updateField(field.id, { label: e.target.value })}
        />

        {/* Field-specific config */}
        <div className="border-t pt-4">
          <h4 className="mb-3 text-sm font-medium text-gray-700">Configuration</h4>
          <definition.ConfigPanel
            field={field as any}
            onChange={(config) => updateField(field.id, { config } as any)}
            allFields={template.fields}
          />
        </div>
      </div>
    </aside>
  )
}
