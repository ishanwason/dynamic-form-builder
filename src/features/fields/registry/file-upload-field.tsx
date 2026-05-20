import { Controller } from 'react-hook-form'
import { FileUploadField, FieldDefinition, FileMetadata } from '@/shared/types'
import { validateArrayMin } from '@/shared/utils/validation'

function FileIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
    </svg>
  )
}

export const fileUploadFieldDefinition: FieldDefinition<FileUploadField> = {
  type: 'file-upload',
  label: 'File Upload',
  icon: FileIcon,
  category: 'input',

  defaultConfig: {
    required: false,
    maxFiles: 5,
  },

  BuilderPreview: ({ field }) => (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-700">{field.label}</span>
        {field.config.required && <span className="text-red-500">*</span>}
      </div>
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
        <FileIcon className="h-8 w-8 mx-auto text-gray-400 mb-2" />
        <p className="text-sm text-gray-500">Click or drag files</p>
        <p className="text-xs text-gray-400 mt-1">Max {field.config.maxFiles} files</p>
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
        <label className="mb-1.5 block text-sm font-medium text-gray-700">Max Files</label>
        <input
          type="number"
          value={field.config.maxFiles || 5}
          onChange={(e) => onChange({ ...field.config, maxFiles: Number(e.target.value) })}
          className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          min={1}
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">Allowed Types</label>
        <input
          type="text"
          value={field.config.allowedFileTypes || ''}
          onChange={(e) => onChange({ ...field.config, allowedFileTypes: e.target.value })}
          placeholder=".pdf,.jpg,.png"
          className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />
        <p className="mt-1 text-xs text-gray-500">Leave empty for all types</p>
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
          const files = (formField.value || []) as FileMetadata[]

          return (
            <div>
              <input
                type="file"
                accept={field.config.allowedFileTypes}
                multiple={field.config.maxFiles !== 1}
                onChange={(e) => {
                  const selectedFiles = Array.from(e.target.files || [])
                  const metadata: FileMetadata[] = selectedFiles.map(file => ({
                    name: file.name,
                    size: file.size,
                    type: file.type,
                  }))
                  const newValue = [...files, ...metadata].slice(0, field.config.maxFiles)
                  formField.onChange(newValue)
                }}
                className="hidden"
                id={`file-${field.id}`}
              />
              <label
                htmlFor={`file-${field.id}`}
                className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50"
              >
                <FileIcon className="h-5 w-5" />
                <span className="text-sm">Choose files</span>
              </label>

              {files.length > 0 && (
                <div className="mt-4 space-y-2">
                  {files.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded border">
                      <div className="flex-1">
                        <div className="text-sm font-medium">{file.name}</div>
                        <div className="text-xs text-gray-500">
                          {(file.size / 1024).toFixed(1)} KB
                        </div>
                      </div>
                      <button
                        onClick={() => formField.onChange(files.filter((_, i) => i !== index))}
                        className="text-red-600 hover:bg-red-50 p-1 rounded"
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        }}
      />
    )
  },

  validate: (value, field, isRequired) => {
    const arrayValue = Array.isArray(value) ? value : []

    if (isRequired && arrayValue.length === 0) {
      return 'At least one file is required'
    }

    return null
  },

  supportedOperators: [] as const,

  evaluateCondition: () => false,
}
