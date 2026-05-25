import { Submission, Template } from '@/shared/types'
import { createRoot } from 'react-dom/client'
import { PrintView } from './PrintView'

export function exportToPDF(template: Template, submission: Submission): boolean {
  try {
    // Create container
    const printContainer = document.createElement('div')
    printContainer.className = 'print-container'
    document.body.appendChild(printContainer)

    // Render print view
    const root = createRoot(printContainer)
    root.render(<PrintView template={template} submission={submission} />)

    // Wait for render then trigger print
    setTimeout(() => {
      // Save original title and set PDF filename
      const originalTitle = document.title
      const filename = `${template.title.replace(/[^a-z0-9]/gi, '_')}_${
        new Date(submission.submittedAt).toISOString().split('T')[0]
      }.pdf`
      document.title = filename

      // Setup cleanup before opening print dialog
      let cleaned = false
      const cleanup = () => {
        if (cleaned) return
        cleaned = true

        // Restore title
        document.title = originalTitle

        // Cleanup DOM
        root.unmount()
        printContainer.remove()

        // Remove listener
        window.removeEventListener('afterprint', handleAfterPrint)
      }

      const handleAfterPrint = () => {
        cleanup()
      }

      // Add listener BEFORE window.print() to ensure it catches the event
      window.addEventListener('afterprint', handleAfterPrint)

      // Trigger print dialog
      window.print()

      // Fallback: cleanup after 1 second if afterprint didn't fire
      // This handles edge cases where the event might not be supported
      setTimeout(() => {
        cleanup()
      }, 1000)
    }, 100)

    return true
  } catch (error) {
    console.error('PDF export failed:', error)
    return false
  }
}
