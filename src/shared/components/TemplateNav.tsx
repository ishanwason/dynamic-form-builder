import { Link, useLocation } from 'react-router-dom'
import { Button } from './Button'

interface TemplateNavProps {
  templateId: string
  templateTitle: string
  showBackHome?: boolean
}

export function TemplateNav({ templateId, templateTitle, showBackHome = true }: TemplateNavProps) {
  const location = useLocation()
  const currentPath = location.pathname

  const isBuilder = currentPath.includes('/builder/')
  const isFill = currentPath.includes('/fill/')
  const isSubmissions = currentPath.includes('/submissions/')

  return (
    <header className="border-b bg-white">
      <div className="mx-auto max-w-7xl px-4 py-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            {showBackHome && (
              <Link to="/" className="text-gray-600 hover:text-gray-900 flex-shrink-0">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </Link>
            )}
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 truncate">{templateTitle}</h1>
              <p className="text-xs sm:text-sm text-gray-500">
                {isBuilder && 'Builder Mode'}
                {isFill && 'Fill Form'}
                {isSubmissions && 'View Submissions'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <Link to={`/builder/${templateId}`}>
              <Button
                variant={isBuilder ? 'primary' : 'ghost'}
                size="sm"
              >
                Edit
              </Button>
            </Link>
            <Link to={`/fill/${templateId}`}>
              <Button
                variant={isFill ? 'primary' : 'ghost'}
                size="sm"
              >
                Fill
              </Button>
            </Link>
            <Link to={`/submissions/${templateId}`}>
              <Button
                variant={isSubmissions ? 'primary' : 'ghost'}
                size="sm"
                className="hidden sm:flex"
              >
                Submissions
              </Button>
              <Button
                variant={isSubmissions ? 'primary' : 'ghost'}
                size="sm"
                className="sm:hidden"
              >
                Subs
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}
