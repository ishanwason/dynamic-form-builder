import { Field } from './field'

export type Template = {
  id: string
  title: string
  fields: Field[]
  createdAt: string
  updatedAt: string
}

export type FileMetadata = {
  name: string
  size: number
  type: string
}

/**
 * Snapshot of field metadata at submission time
 * Preserves original field labels even if template is edited later
 */
export type FieldSnapshot = {
  id: string
  label: string
  type: string
}

export type Submission = {
  id: string
  templateId: string
  answers: Record<string, unknown>
  submittedAt: string
  /**
   * Snapshot of fields at submission time
   * Ensures submissions display with original field labels
   * even if the template is edited later
   */
  fieldSnapshots: FieldSnapshot[]
}
