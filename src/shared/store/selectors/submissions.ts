import { useShallow } from 'zustand/shallow'
import { useStore } from '../index'

// ============================================
// Submission Selectors
// ============================================

/**
 * Get all submissions
 */
export const useSubmissions = () => useStore((state) => state.submissions)

/**
 * Get the getTemplateSubmissions function (for use in loops/maps)
 * Use this when you need to call it multiple times with different IDs
 */
export const useGetTemplateSubmissions = () =>
  useStore(useShallow((state) => state.getTemplateSubmissions))

/**
 * Get submissions for a specific template (direct hook)
 * Use this when you only need submissions for a single template
 * Uses shallow equality to prevent infinite loops from filter() creating new arrays
 */
export const useTemplateSubmissions = (templateId: string) =>
  useStore(useShallow((state) => state.getTemplateSubmissions(templateId)))

/**
 * Get submission by ID
 */
export const useSubmissionById = (submissionId: string | undefined) =>
  useStore(useShallow((state) => state.submissions.find((s) => s.id === submissionId)))

/**
 * Get submission by template ID and submission ID
 */
export const useSubmissionByIds = (
  templateId: string | undefined,
  submissionId: string | undefined
) =>
  useStore((state) => {
    if (!submissionId) return undefined
    return state.submissions.find((s) => s.id === submissionId && s.templateId === templateId)
  })

// ============================================
// Submission Actions
// ============================================

/**
 * Add new submission
 */
export const useAddSubmission = () => useStore((state) => state.addSubmission)

/**
 * Delete submission
 */
export const useDeleteSubmission = () => useStore((state) => state.deleteSubmission)
