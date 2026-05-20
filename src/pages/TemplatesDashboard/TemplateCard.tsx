import { Button, Card, Show } from '@/shared/components'
import { formatDate, LABELS } from '@/shared/constants'
import {
  useDeleteTemplate,
  useTemplateSubmissions,
} from '@/shared/store/selectors'
import type { Template } from '@/shared/types'
import { Link } from 'react-router-dom'

type TemplateCardProps = {
  template: Template
}

export function TemplateCard({ template }: TemplateCardProps) {
  const deleteTemplate = useDeleteTemplate()
  const submissions = useTemplateSubmissions(template.id)

  const handleDelete = () => {
    if (confirm(LABELS.CONFIRM.DELETE_TEMPLATE)) {
      deleteTemplate(template.id)
    }
  }

  return (
    <Card className="p-4 sm:p-6">
      <h3 className="text-lg font-semibold text-gray-900 truncate">
        {template.title}
      </h3>

      <div className="mt-3 flex items-center gap-3 text-xs sm:text-sm text-gray-600">
        <span>{LABELS.TEMPLATE.FIELDS_COUNT(template.fields.length)}</span>
        <span>{LABELS.TEMPLATE.SUBMISSIONS_COUNT(submissions.length)}</span>
      </div>

      <p className="mt-2 text-xs text-gray-500">
        {LABELS.TEMPLATE.MODIFIED_PREFIX} {formatDate(template.updatedAt)}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link to={`/builder/${template.id}`}>
          <Button size="sm">{LABELS.ACTIONS.EDIT}</Button>
        </Link>

        <Link to={`/fill/${template.id}`}>
          <Button size="sm" variant="secondary">
            {LABELS.ACTIONS.FILL}
          </Button>
        </Link>

        <Link to={`/submissions/${template.id}`}>
          <Button size="sm" variant="ghost">
            <span className="hidden sm:inline">{LABELS.ACTIONS.RESPONSES}</span>
            <span className="sm:hidden">{LABELS.ACTIONS.RESPONSES_SHORT}</span>
          </Button>
        </Link>

        <Button size="sm" variant="danger" onClick={handleDelete}>
          <span className="hidden sm:inline">{LABELS.ACTIONS.DELETE}</span>
          <span className="sm:hidden">{LABELS.ACTIONS.DELETE_SHORT}</span>
        </Button>
      </div>
    </Card>
  )
}
