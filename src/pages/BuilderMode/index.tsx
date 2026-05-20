import { BottomDropZone } from '@/features/builder/BottomDropZone'
import { DropZone } from '@/features/builder/DropZone'
import { FieldLibrarySidebar } from '@/features/builder/FieldLibrarySidebar'
import { SortableFieldItem } from '@/features/builder/SortableFieldItem'
import { fieldRegistry } from '@/features/fields/registry'
import {
  BackArrowIcon,
  Button,
  CloseIcon,
  EditIcon,
  EmptyState,
  InfoIcon,
  PlusIcon,
  SettingsIcon,
  Show,
} from '@/shared/components'
import {
  useAddTemplate,
  useSetActiveTemplate,
  useTemplateById,
  useUpdateTemplate,
} from '@/shared/store/selectors'
import { Field, FieldType, Template } from '@/shared/types'
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { v4 as uuidv4 } from 'uuid'
import { DragItemRepresentationCard } from './components/DragItemRepresentationCard'
import { FieldConfigPanel } from './components/FieldConfigPanel'
import { LoadingState } from './components/LoadingState'
import { MobileConfigModal } from './components/MobileConfigModal'
import { MobileStickyFooter } from './components/MobileStickyFooter'
import { TemplateNotFound } from './components/TemplateNotFound'

export default function BuilderMode() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isCreatingNew = id === 'new'
  const storedTemplate = useTemplateById(id)
  const setActiveTemplate = useSetActiveTemplate()
  const addTemplate = useAddTemplate()
  const updateTemplate = useUpdateTemplate()

  // Determine if this is a new template
  const isNewTemplate = isCreatingNew

  // Local state for editing
  const [localTemplate, setLocalTemplate] = useState(storedTemplate)
  const [hasChanges, setHasChanges] = useState(false)
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [activeType, setActiveType] = useState<FieldType | null>(null)
  const [showFieldLibrary, setShowFieldLibrary] = useState(false)
  const [showMobileConfig, setShowMobileConfig] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  )

  // Memoize selected field - only recompute when selectedFieldId or template changes
  const selectedField = useMemo(() => {
    if (!selectedFieldId || !localTemplate) return null
    return localTemplate.fields.find((f) => f.id === selectedFieldId) || null
  }, [selectedFieldId, localTemplate])

  // Initialize local template
  useEffect(() => {
    if (!localTemplate) {
      if (isCreatingNew) {
        // Create a new temporary template
        const newTemplate: Template = {
          id: uuidv4(), // Temporary ID, will be used when saving
          title: 'Untitled Form',
          fields: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        setLocalTemplate(newTemplate)
      } else if (storedTemplate) {
        setLocalTemplate(JSON.parse(JSON.stringify(storedTemplate)))
      }
    }
  }, [storedTemplate, isCreatingNew, localTemplate])

  useEffect(() => {
    if (id) setActiveTemplate(id)
  }, [id, setActiveTemplate])

  const template = localTemplate

  // Show loading state while template is being initialized
  if (!template) {
    return <LoadingState isCreatingNew={isCreatingNew} />
  }

  // If editing an existing template that doesn't exist in store
  if (!isCreatingNew && !storedTemplate) {
    return <TemplateNotFound onBackToDashboard={() => navigate('/')} />
  }

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    setActiveId(active.id as string)

    if (active.data.current?.type === 'field-type') {
      setActiveType(active.data.current.fieldType)
    }
  }

  const handleAddField = (fieldType: FieldType) => {
    if (!template) return
    const definition = fieldRegistry.get(fieldType)
    if (!definition) return

    const newField: Field = {
      id: uuidv4(),
      type: fieldType,
      label: definition.label,
      position: template.fields.length,
      conditions: [],
      defaultVisible: true,
      config: definition.defaultConfig,
    } as Field

    setLocalTemplate({
      ...template,
      fields: [...template.fields, newField],
      updatedAt: new Date().toISOString(),
    })
    setHasChanges(true)
  }

  const handleUpdateField = (fieldId: string, updates: Partial<Field>) => {
    if (!template) return
    setLocalTemplate({
      ...template,
      fields: template.fields.map((f) => (f.id === fieldId ? ({ ...f, ...updates } as Field) : f)),
      updatedAt: new Date().toISOString(),
    })
    setHasChanges(true)
  }

  const handleReorderFields = (startIndex: number, endIndex: number) => {
    if (!template) return

    const movedField = template.fields[startIndex]

    // Single reduce: reorder AND update positions in one pass
    const reorderedFields = template.fields.reduce<Field[]>((acc, field, index) => {
      // Skip the field being moved
      if (index === startIndex) return acc

      // Insert moved field at the target position
      if (acc.length === endIndex) {
        acc.push({ ...movedField, position: acc.length })
      }

      // Add current field with updated position
      acc.push({ ...field, position: acc.length })

      return acc
    }, [])

    // Handle case where field is moved to the end
    if (reorderedFields.length === endIndex) {
      reorderedFields.push({ ...movedField, position: reorderedFields.length })
    }

    setLocalTemplate({
      ...template,
      fields: reorderedFields,
      updatedAt: new Date().toISOString(),
    })
    setHasChanges(true)
  }

  const handleSave = () => {
    if (!template) return

    if (isNewTemplate) {
      // Add new template to store
      addTemplate(template)
    } else {
      // Update existing template
      updateTemplate(template.id, {
        title: template.title,
        fields: template.fields,
        updatedAt: template.updatedAt,
      })
    }

    setHasChanges(false)
    navigate('/')
  }

  const handleDiscard = () => {
    const hasAnyChanges = hasChanges || isNewTemplate
    if (hasAnyChanges) {
      const message = isNewTemplate
        ? 'Discard this new form without saving?'
        : 'Discard all changes?'
      if (!confirm(message)) return
    }
    navigate('/')
  }

  const handlePreview = () => {
    if (!template) return
    // Save current template to localStorage for preview
    localStorage.setItem('preview-template', JSON.stringify(template))
    // Open fill mode in new tab
    window.open(`/fill/${template.id}?preview=true`, '_blank')
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)
    setActiveType(null)

    if (!over || !template) return

    // Dragging from field library
    if (active.data.current?.type === 'field-type') {
      const fieldType = active.data.current.fieldType
      handleAddField(fieldType)
      return
    }

    // Reordering existing fields
    if (active.data.current?.type === 'field') {
      const oldIndex = template.fields.findIndex((f) => f.id === active.id)
      if (oldIndex === -1) return

      // Dropping on bottom zone - move to end
      if (over.id === 'bottom-drop-zone') {
        const lastIndex = template.fields.length - 1
        if (oldIndex !== lastIndex) {
          handleReorderFields(oldIndex, lastIndex)
        }
        return
      }

      // Dropping on another field - reorder
      if (over.id !== 'canvas-drop-zone' && active.id !== over.id) {
        const newIndex = template.fields.findIndex((f) => f.id === over.id)
        if (newIndex !== -1) {
          handleReorderFields(oldIndex, newIndex)
        }
      }
    }
  }

  return (
    <div className="flex h-screen flex-col">
      {/* New form banner - only on mobile for new templates */}
      <Show when={isNewTemplate}>
        <div className="sm:hidden bg-blue-50 border-b border-blue-200 px-4 py-2 flex items-center gap-2">
          <InfoIcon className="h-4 w-4 text-blue-600 flex-shrink-0" />
          <p className="text-xs text-blue-800">
            <strong>Creating new form</strong> - Give it a name and add fields
          </p>
        </div>
      </Show>

      {/* Top bar */}
      <header className="flex h-14 items-center justify-between border-b bg-white px-4 gap-4">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            onClick={handleDiscard}
            className="text-gray-600 hover:text-gray-900 flex-shrink-0"
            title="Back to Dashboard"
          >
            <BackArrowIcon />
          </button>
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="group relative flex items-center gap-2 flex-1 min-w-0 max-w-md">
              <input
                type="text"
                value={template?.title || ''}
                onChange={(e) => {
                  if (!template) return
                  setLocalTemplate({ ...template, title: e.target.value })
                  setHasChanges(true)
                }}
                className="flex-1 min-w-0 border border-gray-300 bg-white text-base sm:text-lg font-semibold text-gray-900 rounded-lg px-3 py-2 hover:border-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20 transition-all placeholder:text-gray-400 placeholder:font-normal"
                placeholder="Click to enter form name..."
              />
              <EditIcon className="absolute right-3 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>
            <Show when={hasChanges || isNewTemplate}>
              <span className="text-xs text-orange-600 flex-shrink-0 whitespace-nowrap">
                {isNewTemplate ? 'New form (not saved)' : 'Unsaved changes'}
              </span>
            </Show>
          </div>
        </div>
        <div className="hidden sm:flex gap-2 flex-shrink-0">
          <Button variant="secondary" size="sm" onClick={handleDiscard}>
            Discard
          </Button>
          <Button variant="secondary" size="sm" onClick={handlePreview}>
            Preview
          </Button>
          <Button variant="primary" size="sm" onClick={handleSave}>
            Save
          </Button>
        </div>
      </header>

      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="flex flex-1 overflow-hidden pb-20 sm:pb-0">
          {/* Field Library - hidden on mobile, shown on larger screens */}
          <div className="hidden lg:block">
            <FieldLibrarySidebar onAddField={handleAddField} />
          </div>

          {/* Canvas */}
          <div className="flex-1 overflow-y-auto bg-gray-50 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-3xl">
              <Show when={template.fields.length > 0} fallback={<DropZone />}>
                <SortableContext
                  items={template.fields.map((f) => f.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-4">
                    {template.fields.map((field) => (
                      <SortableFieldItem
                        key={field.id}
                        field={field}
                        onClick={() => {
                          setSelectedFieldId(field.id)
                          setShowMobileConfig(true)
                        }}
                        isSelected={selectedFieldId === field.id}
                        onDelete={() => {
                          if (confirm('Delete this field?')) {
                            setLocalTemplate({
                              ...template,
                              fields: template.fields.filter((f) => f.id !== field.id),
                            })
                            if (selectedFieldId === field.id) setSelectedFieldId(null)
                            setHasChanges(true)
                          }
                        }}
                      />
                    ))}
                  </div>
                </SortableContext>
                <BottomDropZone />
              </Show>
            </div>
          </div>

          {/* Config Panel - hidden on mobile/tablet, shown on larger screens */}
          <aside className="hidden xl:block w-[320px] border-l bg-gray-50 p-4 overflow-y-auto">
            <Show
              when={selectedField && template}
              fallback={
                <EmptyState
                  icon={<SettingsIcon className="h-12 w-12" />}
                  title="No field selected"
                  description="Click a field to edit its configuration"
                />
              }
            >
              <FieldConfigPanel
                field={selectedField!}
                template={template!}
                onUpdateField={handleUpdateField}
                onDeleteField={() => {
                  if (!selectedField) return
                  setLocalTemplate({
                    ...template!,
                    fields: template!.fields.filter((f) => f.id !== selectedField.id),
                  })
                  setSelectedFieldId(null)
                  setHasChanges(true)
                }}
              />
            </Show>
          </aside>
        </div>

        {/* Drag Overlay */}
        <DragOverlay>
          {activeType && <DragItemRepresentationCard fieldType={activeType} />}
          {activeId && !activeType && template.fields.find((f) => f.id === activeId) && (
            <DragItemRepresentationCard message="Reordering field..." />
          )}
        </DragOverlay>
      </DndContext>

      {/* Mobile Sticky Footer */}
      <MobileStickyFooter onDiscard={handleDiscard} onPreview={handlePreview} onSave={handleSave} />

      {/* Mobile Floating Action Button - Add Field */}
      <button
        onClick={() => setShowFieldLibrary(true)}
        className="lg:hidden fixed bottom-24 right-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full w-14 h-14 flex items-center justify-center shadow-lg z-50"
        title="Add Field"
      >
        <PlusIcon className="w-6 h-6" />
      </button>

      {/* Mobile Field Library Modal */}
      {showFieldLibrary && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end"
          onClick={() => setShowFieldLibrary(false)}
        >
          <div
            className="bg-white w-full rounded-t-2xl max-h-[80vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-semibold">Add Field</h3>
              <button
                onClick={() => setShowFieldLibrary(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <CloseIcon />
              </button>
            </div>
            <div className="overflow-y-auto p-4">
              <FieldLibrarySidebar
                isMobile={true}
                onAddField={(fieldType) => {
                  handleAddField(fieldType)
                  setShowFieldLibrary(false)
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Mobile Field Config Bottom Sheet */}
      <MobileConfigModal
        isOpen={showMobileConfig}
        selectedField={selectedField}
        template={template}
        onClose={() => setShowMobileConfig(false)}
        onUpdateField={handleUpdateField}
        onDeleteField={() => {
          if (!selectedField || !template) return
          setLocalTemplate({
            ...template,
            fields: template.fields.filter((f) => f.id !== selectedField.id),
          })
          setSelectedFieldId(null)
          setShowMobileConfig(false)
          setHasChanges(true)
        }}
      />
    </div>
  )
}
