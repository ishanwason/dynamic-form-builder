import { Button } from '@/shared/components'
import { MobileStickyFooterProps } from './types'

export function MobileStickyFooter({ onDiscard, onPreview, onSave }: MobileStickyFooterProps) {
  return (
    <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 flex gap-3 z-50">
      <Button variant="secondary" className="flex-1" onClick={onDiscard}>
        Discard
      </Button>
      <Button variant="secondary" className="flex-1" onClick={onPreview}>
        Preview
      </Button>
      <Button variant="primary" className="flex-1" onClick={onSave}>
        Save
      </Button>
    </div>
  )
}
