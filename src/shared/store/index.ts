import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { Template, Submission, Field } from '@/shared/types'

type Store = {
  // Templates
  templates: Template[]
  activeTemplateId: string | null

  addTemplate: (template: Template) => void
  updateTemplate: (id: string, updates: Partial<Template>) => void
  deleteTemplate: (id: string) => void
  setActiveTemplate: (id: string | null) => void

  // Builder
  selectedFieldId: string | null

  selectField: (id: string | null) => void
  addField: (field: Field) => void
  updateField: (fieldId: string, updates: Partial<Field>) => void
  deleteField: (fieldId: string) => void
  reorderFields: (startIndex: number, endIndex: number) => void

  // Submissions
  submissions: Submission[]

  addSubmission: (submission: Submission) => void
  deleteSubmission: (id: string) => void

  // Computed
  getActiveTemplate: () => Template | undefined
  getTemplateSubmissions: (templateId: string) => Submission[]
}

export const useStore = create<Store>()(
  persist(
    immer((set, get) => ({
      templates: [],
      activeTemplateId: null,
      selectedFieldId: null,
      submissions: [],

      addTemplate: (template) =>
        set((state) => {
          state.templates.push(template)
        }),

      updateTemplate: (id, updates) =>
        set((state) => {
          const template = state.templates.find((t) => t.id === id)
          if (template) {
            Object.assign(template, updates)
            template.updatedAt = new Date().toISOString()
          }
        }),

      deleteTemplate: (id) =>
        set((state) => {
          state.templates = state.templates.filter((t) => t.id !== id)
          if (state.activeTemplateId === id) {
            state.activeTemplateId = null
          }
          state.submissions = state.submissions.filter((s) => s.templateId !== id)
        }),

      setActiveTemplate: (id) => set({ activeTemplateId: id }),

      selectField: (id) => set({ selectedFieldId: id }),

      addField: (field) =>
        set((state) => {
          const template = state.templates.find((t) => t.id === state.activeTemplateId)
          if (template) {
            template.fields.push(field)
            template.updatedAt = new Date().toISOString()
          }
        }),

      updateField: (fieldId, updates) =>
        set((state) => {
          const template = state.templates.find((t) => t.id === state.activeTemplateId)
          if (template) {
            const field = template.fields.find((f) => f.id === fieldId)
            if (field) {
              Object.assign(field, updates)
              template.updatedAt = new Date().toISOString()
            }
          }
        }),

      deleteField: (fieldId) =>
        set((state) => {
          const template = state.templates.find((t) => t.id === state.activeTemplateId)
          if (template) {
            template.fields = template.fields.filter((f) => f.id !== fieldId)
            template.updatedAt = new Date().toISOString()
          }
          if (state.selectedFieldId === fieldId) {
            state.selectedFieldId = null
          }
        }),

      reorderFields: (startIndex, endIndex) =>
        set((state) => {
          const template = state.templates.find((t) => t.id === state.activeTemplateId)
          if (template) {
            const [removed] = template.fields.splice(startIndex, 1)
            template.fields.splice(endIndex, 0, removed)
            template.fields.forEach((field, index) => {
              field.position = index
            })
            template.updatedAt = new Date().toISOString()
          }
        }),

      addSubmission: (submission) =>
        set((state) => {
          state.submissions.push(submission)
        }),

      deleteSubmission: (id) =>
        set((state) => {
          state.submissions = state.submissions.filter((s) => s.id !== id)
        }),

      getActiveTemplate: () => {
        const state = get()
        return state.templates.find((t) => t.id === state.activeTemplateId)
      },

      getTemplateSubmissions: (templateId) => {
        const state = get()
        return state.submissions.filter((s) => s.templateId === templateId)
      },
    })),
    {
      name: 'formbuilder-storage',
      partialize: (state) => ({
        templates: state.templates,
        submissions: state.submissions,
      }),
    }
  )
)
