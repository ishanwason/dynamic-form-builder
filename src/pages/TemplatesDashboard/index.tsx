import { Button, EmptyState, Show } from '@/shared/components'
import { LABELS } from '@/shared/constants'
import { useTemplates } from '@/shared/store/selectors'
import { useNavigate } from 'react-router-dom'
import { TemplateCard } from './TemplateCard'

export default function TemplatesDashboard() {
  const navigate = useNavigate()
  const templates = useTemplates()

  const handleCreateTemplate = () => {
    // Navigate to /builder/new - template will be created in BuilderMode
    navigate('/builder/new')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Form Builder</h1>
            <Button onClick={handleCreateTemplate} size="sm" className="sm:text-base">
              <span className="hidden sm:inline">{LABELS.TEMPLATE.CREATE_BUTTON}</span>
              <span className="sm:hidden">{LABELS.TEMPLATE.CREATE_BUTTON_SHORT}</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-4 sm:py-8">
        <Show
          when={templates.length > 0}
          fallback={
            <div className="space-y-6">
              <EmptyState
                title={LABELS.EMPTY_STATE.NO_TEMPLATES_TITLE}
                description={LABELS.EMPTY_STATE.NO_TEMPLATES_DESCRIPTION}
                action={
                  <Button onClick={handleCreateTemplate}>{LABELS.TEMPLATE.CREATE_BUTTON}</Button>
                }
              />
              <div className="max-w-md mx-auto">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
                  <h4 className="text-sm font-semibold text-blue-900 mb-3 flex items-center gap-2">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Quick Start Guide
                  </h4>
                  <ol className="text-sm text-blue-800 space-y-2">
                    <li className="flex gap-2">
                      <span className="font-semibold flex-shrink-0">1.</span>
                      <span>
                        Click <strong>"Create Form"</strong> above
                      </span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold flex-shrink-0">2.</span>
                      <span>
                        Give your form a <strong>name</strong> (click the title)
                      </span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold flex-shrink-0">3.</span>
                      <span>
                        Add <strong>fields</strong> by dragging or tapping +
                      </span>
                    </li>
                    <li className="flex gap-2">
                      <span className="font-semibold flex-shrink-0">4.</span>
                      <span>
                        Tap <strong>"Save"</strong> when done
                      </span>
                    </li>
                  </ol>
                </div>
              </div>
            </div>
          }
        >
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map((template) => (
              <TemplateCard key={template.id} template={template} />
            ))}
          </div>
        </Show>
      </main>
    </div>
  )
}
