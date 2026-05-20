import { ToastOptions, ToastMessage } from './types'

class ToastManager {
  private styleElement: HTMLStyleElement | null = null

  private ensureStyles() {
    if (!this.styleElement) {
      this.styleElement = document.createElement('style')
      this.styleElement.textContent = `
        @keyframes slideIn {
          from { transform: translateX(400px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
          from { transform: translateX(0); opacity: 1; }
          to { transform: translateX(400px); opacity: 0; }
        }
      `
      document.head.appendChild(this.styleElement)
    }
  }

  show(message: ToastMessage, options: ToastOptions = {}) {
    this.ensureStyles()

    const { duration = 3000, dismissible = true } = options

    const notification = document.createElement('div')
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #1e40af;
      color: white;
      padding: 16px 24px 16px 16px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 10000;
      font-family: system-ui, sans-serif;
      font-size: 14px;
      max-width: 350px;
      animation: slideIn 0.3s ease-out;
      display: flex;
      align-items: start;
      gap: 12px;
    `

    const content =
      typeof message === 'string'
        ? `<div style="flex: 1;">${message}</div>`
        : `
          <div style="flex: 1;">
            <strong>${message.title}</strong><br/>
            <span style="font-size: 13px; opacity: 0.95;">
              ${message.description}
            </span>
          </div>
        `

    const closeButton = dismissible
      ? `
        <button
          data-dismiss
          style="
            background: none;
            border: none;
            color: white;
            cursor: pointer;
            padding: 0;
            font-size: 20px;
            line-height: 1;
            opacity: 0.8;
            transition: opacity 0.2s;
          "
          title="Dismiss"
        >
          ×
        </button>
      `
      : ''

    notification.innerHTML = content + closeButton

    // Track timeouts for cleanup
    let autoDismissTimeout: ReturnType<typeof setTimeout> | null = null
    let removeTimeout: ReturnType<typeof setTimeout> | null = null

    const cleanup = () => {
      if (autoDismissTimeout) clearTimeout(autoDismissTimeout)
      if (removeTimeout) clearTimeout(removeTimeout)
    }

    const dismiss = () => {
      cleanup()
      notification.style.animation = 'slideOut 0.3s ease-out forwards'
      notification.style.pointerEvents = 'none'

      removeTimeout = setTimeout(() => {
        if (notification.parentElement) {
          notification.remove()
        }
      }, 300)
    }

    if (dismissible) {
      const closeBtn = notification.querySelector('[data-dismiss]')
      if (closeBtn) {
        closeBtn.addEventListener('click', dismiss)
        closeBtn.addEventListener('mouseover', (e) => {
          ;(e.target as HTMLElement).style.opacity = '1'
        })
        closeBtn.addEventListener('mouseout', (e) => {
          ;(e.target as HTMLElement).style.opacity = '0.8'
        })
      }
    }

    document.body.appendChild(notification)

    // Auto-dismiss
    if (duration > 0) {
      autoDismissTimeout = setTimeout(dismiss, duration)
    }

    return { dismiss, cleanup }
  }
}

// Private singleton instance
const toastManager = new ToastManager()

export function useToast() {
  return {
    show: (message: ToastMessage, options?: ToastOptions) => toastManager.show(message, options),
    info: (message: ToastMessage, options?: ToastOptions) => toastManager.show(message, options),
  }
}

export * from './types'
