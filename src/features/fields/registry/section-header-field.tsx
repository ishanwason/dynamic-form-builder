import { SectionHeaderField, FieldDefinition, SectionSize } from '@/shared/types'

function SectionIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
    </svg>
  )
}

export const sectionHeaderFieldDefinition: FieldDefinition<SectionHeaderField> = {
  type: 'section-header',
  label: 'Section Header',
  icon: SectionIcon,
  category: 'layout',

  defaultConfig: {
    size: 'md',
  },

  BuilderPreview: ({ field }) => {
    const sizeClasses = {
      xs: 'text-sm',
      sm: 'text-base',
      md: 'text-lg',
      lg: 'text-xl',
      xl: 'text-2xl',
    }
    return (
      <div className={`font-bold text-gray-900 ${sizeClasses[field.config.size]}`}>
        {field.label}
      </div>
    )
  },

  ConfigPanel: ({ field, onChange }) => (
    <div className="space-y-4">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">Size</label>
        <select
          value={field.config.size}
          onChange={(e) => onChange({ ...field.config, size: e.target.value as SectionSize })}
          className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="xs">Extra Small</option>
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
          <option value="xl">Extra Large</option>
        </select>
      </div>
    </div>
  ),

  FillComponent: ({ field }) => {
    const sizeClasses = {
      xs: 'text-sm',
      sm: 'text-base',
      md: 'text-lg',
      lg: 'text-xl',
      xl: 'text-2xl',
    }
    return (
      <div className={`font-bold text-gray-900 mb-2 ${sizeClasses[field.config.size]}`}>
        {field.label}
      </div>
    )
  },

  validate: () => null,

  supportedOperators: [] as const,

  evaluateCondition: () => false,
}
