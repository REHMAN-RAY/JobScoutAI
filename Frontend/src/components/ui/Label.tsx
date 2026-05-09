import { LabelHTMLAttributes, ReactNode } from 'react'
import { clsx } from 'clsx'

interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  children: ReactNode
}

export function Label({ children, className, ...props }: LabelProps) {
  return (
    <label className={clsx('block text-sm font-medium text-slate-800 dark:text-slate-200', className)} {...props}>
      {children}
    </label>
  )
}
