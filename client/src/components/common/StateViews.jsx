import { Loader2, AlertCircle, Inbox, RefreshCw } from 'lucide-react'

export function LoadingState({ message = 'Loading data...' }) {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-slate-800/80 bg-slate-900/50 p-8 text-center">
      <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      <p className="mt-3 text-sm font-medium text-slate-300">{message}</p>
    </div>
  )
}

export function ErrorState({
  title = 'Unable to load data',
  message = 'An unexpected error occurred while communicating with the server.',
  onRetry,
  action
}) {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-red-500/25 bg-red-500/5 p-8 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-500/15 text-red-400">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-100">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-400">{message}</p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-slate-100 hover:bg-slate-700 border border-slate-700 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
        )}
        {action}
      </div>
    </div>
  )
}

export function EmptyState({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'There are no items to display yet.',
  action
}) {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-900/40 p-8 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-800/80 text-slate-400">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-100">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-400">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
