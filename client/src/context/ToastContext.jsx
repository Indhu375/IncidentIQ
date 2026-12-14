import { createContext, useCallback, useContext, useState } from 'react'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback(
    ({ type = 'info', title, message, duration = 4000 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
      setToasts((prev) => [...prev, { id, type, title, message }])

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id)
        }, duration)
      }
    },
    [removeToast]
  )

  const toast = {
    success: (message, title = 'Success') =>
      showToast({ type: 'success', title, message }),
    error: (message, title = 'Error') =>
      showToast({ type: 'error', title, message, duration: 5500 }),
    info: (message, title = 'Notice') =>
      showToast({ type: 'info', title, message })
  }

  return (
    <ToastContext.Provider value={toast}>
      {children}

      {/* Toast stack */}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0 pointer-events-none"
      >
        {toasts.map((item) => {
          const isSuccess = item.type === 'success'
          const isError = item.type === 'error'

          const borderClass = isSuccess
            ? 'border-emerald-500/40 bg-slate-900/95'
            : isError
              ? 'border-red-500/40 bg-slate-900/95'
              : 'border-blue-500/40 bg-slate-900/95'

          const Icon = isSuccess
            ? CheckCircle2
            : isError
              ? AlertCircle
              : Info

          const iconClass = isSuccess
            ? 'text-emerald-400'
            : isError
              ? 'text-red-400'
              : 'text-blue-400'

          return (
            <div
              key={item.id}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-xl shadow-black/40 backdrop-blur ${borderClass}`}
            >
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconClass}`} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-100">
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
                  {item.message}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeToast(item.id)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return ctx
}
