/**
 * Centralized Zustand selectors for type-safe and reusable state access
 *
 * Benefits:
 * - DRY: Avoid repeating selectors across components
 * - Type Safety: Better TypeScript inference
 * - Performance: Zustand automatically optimizes re-renders
 * - Maintainability: Single source of truth
 * - Testing: Easy to test selectors in isolation
 */

// Template selectors
export {
  useTemplates,
  useActiveTemplateId,
  useTemplateById,
  useActiveTemplate,
  useAddTemplate,
  useUpdateTemplate,
  useDeleteTemplate,
  useSetActiveTemplate,
} from './templates'

// Field selectors
export {
  useSelectedFieldId,
  useSelectedField,
  useSelectField,
  useAddField,
  useUpdateField,
  useDeleteField,
  useReorderFields,
} from './fields'

// Submission selectors
export {
  useSubmissions,
  useGetTemplateSubmissions,
  useTemplateSubmissions,
  useSubmissionById,
  useSubmissionByIds,
  useAddSubmission,
  useDeleteSubmission,
} from './submissions'
