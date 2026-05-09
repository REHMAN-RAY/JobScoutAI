import { createContext, ReactNode, useCallback, useContext, useState } from 'react'
import { AlertCircle, CheckCircle2, Info, X, XCircle, Bell } from 'lucide-react'
import { clsx } from 'clsx'

export type ToastType = 'success' | 'error' | 'info' | 'warning'

export interface ToastMessage {
  id: string
  type: ToastType
  title: string
  description?: string
}

interface ToastContextType {
  toasts: ToastMessage[]
  addToast: (toast: Omit<ToastMessage, 'id'>) => void
  removeToast: (id: string) => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const removeToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = Math.random().toString(36).slice(2, 10)
    const message = { ...toast, id }
    setToasts((current) => [...current, message])
    window.setTimeout(() => removeToast(id), 5000)
  }, [removeToast])

  return <ToastContext.Provider value={{ toasts, addToast, removeToast }}>{children}</ToastContext.Provider>
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used inside ToastProvider')
  }
  return context
}

const iconMap: Record<ToastType, ReactNode> = {
  success: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
  error: <XCircle className="w-5 h-5 text-rose-600" />,
  info: <Info className="w-5 h-5 text-sky-600" />,
  warning: <Bell className="w-5 h-5 text-amber-600" />,
}

const styleMap: Record<ToastType, string> = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/90 dark:text-emerald-100',
  error: 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900 dark:bg-rose-950/90 dark:text-rose-100',
  info: 'border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-900 dark:bg-sky-950/90 dark:text-sky-100',
  warning: 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/90 dark:text-amber-100',
}

export function ToastContainer() {
  const { toasts, removeToast } = useToast()
  return (
    <div className="fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-3">
      {toasts.map((toast) => (
        <div key={toast.id} className={clsx('rounded-3xl border p-4 shadow-lg', styleMap[toast.type])}>
          <div className="flex items-start gap-3">
            <div>{iconMap[toast.type]}</div>
            <div className="flex-1">
              <p className="font-semibold">{toast.title}</p>
              {toast.description && <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">{toast.description}</p>}
            </div>
            <button onClick={() => removeToast(toast.id)} className="rounded-full p-1 text-slate-500 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
