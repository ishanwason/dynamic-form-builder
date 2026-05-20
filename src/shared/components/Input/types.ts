import { ReactNode } from 'react'

export type InputProps = {
  label?: string
  error?: string
  prefix?: ReactNode
  suffix?: ReactNode
  className?: string
} & React.InputHTMLAttributes<HTMLInputElement>
