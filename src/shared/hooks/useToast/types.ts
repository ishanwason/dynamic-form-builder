export type ToastOptions = {
  duration?: number
  dismissible?: boolean
}

export type ToastType = 'info' | 'success' | 'error' | 'warning'

export type ToastMessage = string | {
  title: string
  description: string
}
