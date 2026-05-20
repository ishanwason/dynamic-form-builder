import { Submission, Template } from '@/shared/types'

export type SubmissionCardProps = {
  submission: Submission
  template: Template
  fieldSnapshotMap: Map<string, { id: string; label: string; type: string }>
  currentFieldMap: Map<string, any>
  onCardClick: () => void
  onExportPDF: () => void
  onDelete: () => void
}
