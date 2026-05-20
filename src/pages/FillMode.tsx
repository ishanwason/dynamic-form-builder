import { useConditionalEngine } from '@/features/conditional-engine/useConditionalEngine'
import { fieldRegistry } from '@/features/fields/registry'
import { Button, Card, TemplateNav } from '@/shared/components'
import { useAddSubmission, useTemplateById } from '@/shared/store/selectors'
import { Template } from '@/shared/types'
import { buildDefaultValues, validateFormData } from '@/shared/utils/validation'
import { useMemo } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { v4 as uuidv4 } from 'uuid'

export default function FillMode() {
  const { id } = useParams()
  const navigate = useNavigate()
  const addSubmission = useAddSubmission()
  const [searchParams] = useSearchParams()

  // Check if in preview mode
  const isPreview = searchParams.get('preview') === 'true'

  // Get template from store
  const storedTemplate = useTemplateById(id)

  // Memoize preview template loading from localStorage - only load once
  const previewTemplate = useMemo(() => {
    if (!isPreview) return null
    const previewData = localStorage.getItem('preview-template')
    if (previewData) {
      try {
        return JSON.parse(previewData) as Template
      } catch (e) {
        console.error('Failed to parse preview template', e)
        return null
      }
    }
    return null
  }, [isPreview])

  // Use preview template if in preview mode, otherwise use stored template
  const template = isPreview ? previewTemplate : storedTemplate

  // Memoize default values - only recompute if template fields change
  const defaultValues = useMemo(() => {
    if (!template) return {}
    return buildDefaultValues(template.fields)
  }, [template?.fields])

  const form = useForm<Record<string, any>>({
    defaultValues,
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  })

  if (!template) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-gray-600">Template not found</p>
          <Button onClick={() => navigate('/')} className="mt-4">
            Back to Dashboard
          </Button>
        </div>
      </div>
    )
  }

  const {
    control,
    handleSubmit,
    formState: { errors },
    clearErrors,
  } = form

  // Watch form values for conditional logic
  const formValues = useWatch({ control }) || {}

  // Evaluate conditional logic
  const { visibility, required } = useConditionalEngine(template.fields, formValues)

  const onSubmit = (data: any) => {
    // Clear all previous errors
    clearErrors()

    // Validate the form data
    const result = validateFormData(data, template.fields, visibility, required)

    if (!result.success) {
      // Set validation errors for each field
      result.errors.forEach((message, fieldId) => {
        form.setError(fieldId, {
          type: 'validation',
          message,
        })
      })

      // Scroll to first error
      setTimeout(() => {
        const firstErrorField = Array.from(result.errors.keys())[0]
        if (firstErrorField) {
          const element = document.querySelector(`[name="${firstErrorField}"]`)
          element?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }
      }, 0)

      return
    }

    if (isPreview) {
      alert('Preview mode - form not saved. Close this window to return to builder.')
      window.close()
      return
    }

    // Filter out hidden fields
    const visibleData = Object.keys(data)
      .filter((fieldId) => visibility.get(fieldId) !== false)
      .reduce((acc, fieldId) => {
        acc[fieldId] = data[fieldId]
        return acc
      }, {} as Record<string, unknown>)

    // Create field snapshots to preserve labels even if template is edited later
    const fieldSnapshots = template.fields.map((field) => ({
      id: field.id,
      label: field.label,
      type: field.type,
    }))

    const submission = {
      id: uuidv4(),
      templateId: template.id,
      answers: visibleData,
      submittedAt: new Date().toISOString(),
      fieldSnapshots,
    }
    addSubmission(submission)
    alert('Form submitted successfully!')
    navigate('/')
  }

  // Memoize visible fields - only recompute when template fields or visibility changes
  const visibleFields = useMemo(() => {
    return template.fields.filter((field) => {
      const isVisible = visibility.get(field.id) ?? true
      return isVisible
    })
  }, [template.fields, visibility])

  // Memoize field map and sorted fields together (same dependency)
  const { fieldMap, sortedFields } = useMemo(() => {
    return {
      fieldMap: new Map(template.fields.map((f) => [f.id, f])),
      sortedFields: [...template.fields].sort((a, b) => a.position - b.position),
    }
  }, [template.fields])

  return (
    <div className="min-h-screen bg-gray-50">
      <TemplateNav templateId={template.id} templateTitle={template.title} />

      {isPreview && (
        <div className="bg-blue-600 text-white py-2 px-4 text-center text-sm">
          <strong>Preview Mode</strong> - This form will not be saved. Close this window to return
          to builder.
        </div>
      )}

      <div className="mx-auto max-w-2xl px-4 py-4 sm:py-8">
        <Card className="p-4 sm:p-6 lg:p-8">
          <div className="mb-6">
            <p className="text-gray-600">
              {visibleFields.length === 0
                ? 'This form has no fields yet. Add fields in the builder to get started.'
                : 'Fill out the form below'}
            </p>
          </div>

          {visibleFields.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 mb-4">No fields to display</p>
              <Button onClick={() => navigate(`/builder/${template.id}`)}>
                Add Fields in Builder
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {sortedFields.map((field) => {
                const isVisible = visibility.get(field.id) ?? true
                const isRequired = required.get(field.id) ?? false

                if (!isVisible) return null

                const definition = fieldRegistry.get(field.type)
                if (!definition) return null
                const { FillComponent } = definition
                return (
                  <div key={field.id}>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      {field.label}
                      {isRequired && <span className="ml-1 text-red-500">*</span>}
                    </label>
                    <FillComponent field={field} control={control} isVisible={isVisible} />
                    {errors[field.id] && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors[field.id]?.message as string}
                      </p>
                    )}
                  </div>
                )
              })}

              <div className="flex gap-4 pt-4">
                <Button type="submit" className="flex-1">
                  Submit
                </Button>
                <Button type="button" variant="secondary" onClick={() => navigate('/')}>
                  Cancel
                </Button>
              </div>

              {/* Show error count for debugging */}
              {Object.keys(errors).length > 0 && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-800 font-medium">
                    Please fix {Object.keys(errors).length} error(s) before submitting:
                  </p>
                  <ul className="mt-2 text-sm text-red-700 list-disc list-inside">
                    {Object.keys(errors).map((fieldId) => {
                      const field = fieldMap.get(fieldId)
                      return (
                        <li key={fieldId}>
                          {field?.label || fieldId}: {errors[fieldId]?.message as string}
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}
            </form>
          )}
        </Card>
      </div>
    </div>
  )
}
