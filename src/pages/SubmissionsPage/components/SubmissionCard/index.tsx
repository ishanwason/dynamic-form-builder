import { Button, Card, Show } from '@/shared/components'
import { formatSubmissionValue } from '../../utils/formatValue'
import { SubmissionCardProps } from './types'

export function SubmissionCard({
  submission,
  template,
  fieldSnapshotMap,
  currentFieldMap,
  onCardClick,
  onExportPDF,
  onDelete,
}: SubmissionCardProps) {
  const answerEntries = Object.entries(submission.answers)
  const previewEntries = answerEntries.slice(0, 3)
  const hasMoreFields = answerEntries.length > 3

  return (
    <Card
      className="p-4 sm:p-6 cursor-pointer hover:shadow-lg transition-shadow"
      onClick={onCardClick}
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-600">
            Submitted: {new Date(submission.submittedAt).toLocaleString()}
          </p>
          <div className="mt-4 space-y-2">
            {previewEntries.map(([fieldId, value]) => {
              const fieldSnapshot = fieldSnapshotMap.get(fieldId)
              const currentField = currentFieldMap.get(fieldId)

              const label = fieldSnapshot?.label || currentField?.label || "(Deleted Field)"
              const exists = fieldSnapshot || currentField
              const displayValue = formatSubmissionValue(value)

              return (
                <div key={fieldId} className="text-sm">
                  <span className="font-medium">{label}:</span>{" "}
                  <span className={exists ? "text-gray-600" : "text-gray-400 italic"}>
                    {displayValue}
                  </span>
                </div>
              )
            })}
            <Show when={hasMoreFields}>
              <p className="text-sm text-gray-500">
                +{answerEntries.length - 3} more fields
              </p>
            </Show>
          </div>
        </div>
        <div className="flex gap-2 flex-shrink-0 w-full sm:w-auto">
          <Button
            size="sm"
            variant="secondary"
            onClick={(e) => {
              e.stopPropagation()
              onExportPDF()
            }}
            className="flex-1 sm:flex-initial"
          >
            <span className="hidden sm:inline">Export PDF</span>
            <span className="sm:hidden">PDF</span>
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={(e) => {
              e.stopPropagation()
              if (confirm("Delete this submission?")) {
                onDelete()
              }
            }}
            className="flex-1 sm:flex-initial"
          >
            Delete
          </Button>
        </div>
      </div>
    </Card>
  )
}
