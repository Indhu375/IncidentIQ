import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Pencil,
  Trash2,
  User,
  Server,
  Calendar,
  CheckCircle2,
  FileText,
  Wrench
} from 'lucide-react'
import { getIncidentById, deleteIncident } from '../api/incidentsApi'
import { formatDateTime, getErrorMessage } from '../utils/formatters'
import {
  SeverityBadge,
  StatusBadge,
  EnvironmentBadge
} from '../components/common/Badges'
import { LoadingState, ErrorState } from '../components/common/StateViews'
import ConfirmDialog from '../components/common/ConfirmDialog'
import TimelineSection from '../components/incidents/TimelineSection'
import ActionItemsSection from '../components/incidents/ActionItemsSection'
import { useToast } from '../context/ToastContext'

export default function IncidentDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()

  const [incident, setIncident] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const fetchIncident = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const result = await getIncidentById(id)
      setIncident(result.data)
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load incident details.'))
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const result = await getIncidentById(id)
        if (cancelled) return
        setIncident(result.data)
        setError('')
      } catch (err) {
        if (cancelled) return
        setError(getErrorMessage(err, 'Failed to load incident details.'))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [id])

  const handleDelete = async () => {
    try {
      setDeleting(true)
      await deleteIncident(id)
      toast.success('Incident deleted successfully.')
      navigate('/incidents')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete incident.'))
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return <LoadingState message="Loading incident details..." />
  }

  if (error || !incident) {
    return (
      <ErrorState
        title="Incident unavailable"
        message={error || 'The requested incident could not be found.'}
        onRetry={fetchIncident}
        action={
          <Link
            to="/incidents"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Incidents
          </Link>
        }
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* Top navigation & actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2 min-w-0">
          <Link
            to="/incidents"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Incidents
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <SeverityBadge severity={incident.severity} />
            <StatusBadge status={incident.status} />
            <EnvironmentBadge environment={incident.environment} />
          </div>

          <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl break-words">
            {incident.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to={`/incidents/${incident._id}/edit`}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-sm font-medium text-slate-100 hover:bg-slate-700 transition-colors"
          >
            <Pencil className="h-4 w-4" />
            Edit Incident
          </Link>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-sm font-medium text-red-400 hover:bg-red-500/20 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>

      {/* Overview & Metadata */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Description + Postmortem Summary */}
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-5 sm:p-6">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Incident Description
            </h3>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
              {incident.description}
            </p>
          </section>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Root Cause */}
            <section className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <FileText className="h-4 w-4 text-blue-400" />
                Root Cause
              </div>
              {incident.rootCause ? (
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
                  {incident.rootCause}
                </p>
              ) : (
                <p className="mt-3 text-sm italic text-slate-500">
                  Not documented yet.{' '}
                  <Link
                    to={`/incidents/${incident._id}/edit`}
                    className="not-italic font-medium text-blue-400 hover:underline"
                  >
                    Add root cause
                  </Link>
                </p>
              )}
            </section>

            {/* Resolution */}
            <section className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <Wrench className="h-4 w-4 text-emerald-400" />
                Resolution Details
              </div>
              {incident.resolution ? (
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
                  {incident.resolution}
                </p>
              ) : (
                <p className="mt-3 text-sm italic text-slate-500">
                  No resolution recorded yet.{' '}
                  <Link
                    to={`/incidents/${incident._id}/edit`}
                    className="not-italic font-medium text-blue-400 hover:underline"
                  >
                    Add resolution
                  </Link>
                </p>
              )}
            </section>
          </div>
        </div>

        {/* Metadata Sidebar Card */}
        <aside className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-5 sm:p-6 h-fit">
          <h3 className="border-b border-slate-800 pb-3 text-sm font-semibold text-slate-100">
            Incident Metadata
          </h3>
          <dl className="mt-4 space-y-4 text-sm">
            <div className="flex items-start justify-between gap-3">
              <dt className="flex items-center gap-2 text-slate-400">
                <User className="h-4 w-4 text-slate-500" />
                Assigned To
              </dt>
              <dd className="font-medium text-slate-100 text-right">
                {incident.assignedTo || 'Unassigned'}
              </dd>
            </div>

            <div className="flex items-start justify-between gap-3">
              <dt className="flex items-center gap-2 text-slate-400">
                <Server className="h-4 w-4 text-slate-500" />
                Environment
              </dt>
              <dd>
                <EnvironmentBadge environment={incident.environment} />
              </dd>
            </div>

            <div className="flex items-start justify-between gap-3">
              <dt className="flex items-center gap-2 text-slate-400">
                <Calendar className="h-4 w-4 text-slate-500" />
                Started At
              </dt>
              <dd className="text-right text-slate-200">
                {formatDateTime(incident.startedAt)}
              </dd>
            </div>

            <div className="flex items-start justify-between gap-3">
              <dt className="flex items-center gap-2 text-slate-400">
                <CheckCircle2 className="h-4 w-4 text-slate-500" />
                Resolved At
              </dt>
              <dd className="text-right text-slate-200">
                {incident.resolvedAt
                  ? formatDateTime(incident.resolvedAt)
                  : 'Not resolved yet'}
              </dd>
            </div>

            <div className="border-t border-slate-800/80 pt-3 flex items-start justify-between gap-3 text-xs">
              <dt className="text-slate-500">Created</dt>
              <dd className="text-slate-400">
                {formatDateTime(incident.createdAt)}
              </dd>
            </div>

            <div className="flex items-start justify-between gap-3 text-xs">
              <dt className="text-slate-500">Last Updated</dt>
              <dd className="text-slate-400">
                {formatDateTime(incident.updatedAt)}
              </dd>
            </div>
          </dl>
        </aside>
      </div>

      {/* Timeline & Action Items */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <TimelineSection
          incidentId={incident._id}
          timeline={incident.timeline || []}
          onTimelineUpdated={fetchIncident}
        />

        <ActionItemsSection
          incidentId={incident._id}
          actionItems={incident.actionItems || []}
          onActionItemsUpdated={fetchIncident}
        />
      </div>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deleteOpen}
        title="Delete Incident"
        message={`Are you sure you want to permanently delete "${incident.title}"? This will remove all timeline updates and action items.`}
        confirmLabel="Delete Incident"
        isLoading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  )
}
