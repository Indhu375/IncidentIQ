import { Link } from 'react-router-dom'
import { Compass, ArrowLeft } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center rounded-xl border border-slate-800/80 bg-slate-900/50 p-8 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-500/15 text-blue-400">
        <Compass className="h-6 w-6" />
      </div>
      <h2 className="mt-4 text-xl font-bold text-white">Page not found</h2>
      <p className="mt-2 max-w-md text-sm text-slate-400">
        The route you requested does not exist. Return to the IncidentIQ dashboard or incident directory.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
        >
          <ArrowLeft className="h-4 w-4" />
          Go to Dashboard
        </Link>
        <Link
          to="/incidents"
          className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700"
        >
          View Incidents
        </Link>
      </div>
    </div>
  )
}
