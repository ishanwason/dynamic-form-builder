import { createRoot } from 'react-dom/client'
import { Template, Submission } from '@/shared/types'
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
      const filename = `${template.title.replace(/[^a-z0-9]/gi, '_')}_${new Date(submission.submittedAt).toISOString().split('T')[0]}.pdf`
      document.title = filename

      window.print()

      // Restore original title after print
      setTimeout(() => {
        document.title = originalTitle
      }, 100)

      // Cleanup after print dialog closes
      const handleAfterPrint = () => {
        root.unmount()
        printContainer.remove()
        window.removeEventListener('afterprint', handleAfterPrint)
      }

      window.addEventListener('afterprint', handleAfterPrint)
    }, 100)

    return true
  } catch (error) {
    console.error('PDF export failed:', error)
    return false
  }
}
