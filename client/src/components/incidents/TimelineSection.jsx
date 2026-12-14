import { useMemo, useState } from 'react'
import { Clock, Plus, User, Loader2 } from 'lucide-react'
import { addTimelineEvent } from '../../api/incidentsApi'
import { formatDateTime, getErrorMessage } from '../../utils/formatters'
import { useToast } from '../../context/ToastContext'

export default function TimelineSection({ incidentId, timeline = [], onTimelineUpdated }) {
  const toast = useToast()
  const [eventText, setEventText] = useState('')
  const [updatedBy, setUpdatedBy] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const sortedTimeline = useMemo(() => {
    return [...timeline].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    )
  }, [timeline])

  const handleAddEvent = async (e) => {
    e.preventDefault()

    if (!eventText.trim()) {
      setFieldError('Event description is required.')
      return
    }

    try {
      setSubmitting(true)
      setFieldError('')
      const result = await addTimelineEvent(incidentId, {
        event: eventText.trim(),
        updatedBy: updatedBy.trim() || 'System'
      })

      setEventText('')
      setUpdatedBy('')
      toast.success('Timeline event added.')
      if (onTimelineUpdated) {
        await onTimelineUpdated(result.data)
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to add timeline event.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <Clock className="h-5 w-5 text-blue-400" />
          <h2 className="text-base font-semibold text-slate-100">
            Incident Timeline
          </h2>
        </div>
        <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300">
          {sortedTimeline.length} {sortedTimeline.length === 1 ? 'event' : 'events'}
        </span>
      </div>

      {/* Chronological list */}
      <div className="mt-5">
        {sortedTimeline.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-800 bg-slate-950/40 p-6 text-center">
            <p className="text-sm text-slate-400">
              No timeline events recorded yet. Add the first update below.
            </p>
          </div>
        ) : (
          <ol className="relative ml-2.5 space-y-5 border-l border-slate-800 pl-6">
            {sortedTimeline.map((entry, index) => (
              <li key={entry._id || `${entry.timestamp}-${index}`} className="relative">
                <span className="absolute -left-[31px] top-1.5 flex h-3 w-3 items-center justify-center rounded-full border-2 border-blue-500 bg-slate-950" />
                <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
                      <User className="h-3.5 w-3.5 text-blue-400" />
                      {entry.updatedBy || 'System'}
                    </span>
                    <time dateTime={entry.timestamp}>
                      {formatDateTime(entry.timestamp)}
                    </time>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-100">
                    {entry.event}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>

      {/* Add event form */}
      <form
        onSubmit={handleAddEvent}
        className="mt-6 rounded-lg border border-slate-800/80 bg-slate-950/50 p-4"
      >
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Add Timeline Update
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label htmlFor="timeline-event" className="sr-only">
              Event Description
            </label>
            <input
              id="timeline-event"
              type="text"
              value={eventText}
              onChange={(e) => {
                setEventText(e.target.value)
                if (fieldError) setFieldError('')
              }}
              placeholder="e.g., Rolled back payment service to v2.4.1"
              className={`w-full rounded-lg border bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 ${
                fieldError
                  ? 'border-red-500/70 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-slate-700/80 focus:border-blue-500 focus:ring-blue-500/20'
              }`}
            />
            {fieldError && (
              <p className="mt-1 text-xs text-red-400">{fieldError}</p>
            )}
          </div>
          <div>
            <label htmlFor="timeline-updated-by" className="sr-only">
              Updated By
            </label>
            <input
              id="timeline-updated-by"
              type="text"
              value={updatedBy}
              onChange={(e) => setUpdatedBy(e.target.value)}
              placeholder="Updated by (e.g., Indhu)"
              className="w-full rounded-lg border border-slate-700/80 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>
        <div className="mt-3 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60 transition-colors"
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            {submitting ? 'Adding...' : 'Add Event'}
          </button>
        </div>
      </form>
    </section>
  )
}
