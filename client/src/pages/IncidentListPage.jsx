import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  PlusCircle,
  Eye,
  Pencil,
  Trash2,
  X,
  Filter,
  AlertTriangle
} from 'lucide-react'
import { getIncidents, deleteIncident } from '../api/incidentsApi'
import { SEVERITIES, STATUSES } from '../constants/incidentOptions'
import { formatDateTime, getErrorMessage } from '../utils/formatters'
import {
  SeverityBadge,
  StatusBadge,
  EnvironmentBadge
} from '../components/common/Badges'
import {
  LoadingState,
  ErrorState,
  EmptyState
} from '../components/common/StateViews'
import ConfirmDialog from '../components/common/ConfirmDialog'
import { useToast } from '../context/ToastContext'

export default function IncidentListPage() {
  const toast = useToast()

  const [incidents, setIncidents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Filters connected to backend query parameters
  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [severityFilter, setSeverityFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  // Delete dialog state
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  // Debounce search input before hitting backend
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchInput])

  const fetchIncidents = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const result = await getIncidents({
        search: debouncedSearch,
        severity: severityFilter,
        status: statusFilter
      })
      setIncidents(result.data || [])
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to fetch incidents.'))
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch, severityFilter, statusFilter])

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const result = await getIncidents({
          search: debouncedSearch,
          severity: severityFilter,
          status: statusFilter
        })
        if (cancelled) return
        setIncidents(result.data || [])
        setError('')
      } catch (err) {
        if (cancelled) return
        setError(getErrorMessage(err, 'Failed to fetch incidents.'))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [debouncedSearch, severityFilter, statusFilter])

  const hasActiveFilters = Boolean(
    debouncedSearch.trim() || severityFilter || statusFilter
  )

  const clearFilters = () => {
    setSearchInput('')
    setDebouncedSearch('')
    setSeverityFilter('')
    setStatusFilter('')
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    try {
      setDeleting(true)
      await deleteIncident(deleteTarget._id)
      toast.success(`Deleted "${deleteTarget.title}".`)
      setDeleteTarget(null)
      await fetchIncidents()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete incident.'))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            Incidents
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Search, filter, and manage active and historical incidents.
          </p>
        </div>

        <Link
          to="/incidents/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition-colors"
        >
          <PlusCircle className="h-4 w-4" />
          New Incident
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-4 space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Search */}
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by incident title or description..."
              aria-label="Search incidents"
              className="w-full rounded-lg border border-slate-700/80 bg-slate-950/80 py-2.5 pl-10 pr-9 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('')
                  setDebouncedSearch('')
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-200"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Severity filter */}
          <div className="md:col-span-3">
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              aria-label="Filter by severity"
              className="w-full rounded-lg border border-slate-700/80 bg-slate-950/80 px-3 py-2.5 text-sm text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="" className="bg-slate-900">
                All Severities
              </option>
              {SEVERITIES.map((sev) => (
                <option key={sev} value={sev} className="bg-slate-900">
                  {sev}
                </option>
              ))}
            </select>
          </div>

          {/* Status filter */}
          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="w-full rounded-lg border border-slate-700/80 bg-slate-950/80 px-3 py-2.5 text-sm text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="" className="bg-slate-900">
                All Statuses
              </option>
              {STATUSES.map((st) => (
                <option key={st} value={st} className="bg-slate-900">
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick filter summary & clear */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-blue-400" />
            <span>
              Showing{' '}
              <strong className="text-slate-200">{incidents.length}</strong>{' '}
              {incidents.length === 1 ? 'incident' : 'incidents'}
            </span>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium text-blue-400 hover:bg-blue-500/10 hover:text-blue-300"
            >
              <X className="h-3.5 w-3.5" />
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <LoadingState message="Fetching incidents..." />
      ) : error ? (
        <ErrorState
          title="Could not load incidents"
          message={error}
          onRetry={fetchIncidents}
        />
      ) : incidents.length === 0 ? (
        <EmptyState
          icon={AlertTriangle}
          title={
            hasActiveFilters
              ? 'No matching incidents found'
              : 'No incidents recorded yet'
          }
          description={
            hasActiveFilters
              ? 'Try adjusting your search query, severity, or status filters.'
              : 'Log your first incident to start tracking investigations, timelines, and action items.'
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700"
              >
                Reset Filters
              </button>
            ) : (
              <Link
                to="/incidents/new"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
              >
                <PlusCircle className="h-4 w-4" />
                Report Incident
              </Link>
            )
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-hidden rounded-xl border border-slate-800/80 bg-slate-900/70">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-800 bg-slate-900/90 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-5 py-3.5">Title</th>
                    <th className="px-4 py-3.5">Severity</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Assigned To</th>
                    <th className="px-4 py-3.5">Environment</th>
                    <th className="px-4 py-3.5">Created</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {incidents.map((incident) => (
                    <tr
                      key={incident._id}
                      className="hover:bg-slate-800/35 transition-colors"
                    >
                      <td className="px-5 py-4 max-w-xs">
                        <Link
                          to={`/incidents/${incident._id}`}
                          className="font-medium text-slate-100 hover:text-blue-400 transition-colors line-clamp-1"
                        >
                          {incident.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-slate-400 line-clamp-1">
                          {incident.description}
                        </p>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <SeverityBadge severity={incident.severity} />
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <StatusBadge status={incident.status} />
                      </td>
                      <td className="px-4 py-4 text-slate-300 whitespace-nowrap">
                        {incident.assignedTo || 'Unassigned'}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <EnvironmentBadge environment={incident.environment} />
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-400 whitespace-nowrap">
                        {formatDateTime(incident.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Link
                            to={`/incidents/${incident._id}`}
                            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-blue-400 transition-colors"
                            title="View details"
                            aria-label={`View ${incident.title}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link
                            to={`/incidents/${incident._id}/edit`}
                            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
                            title="Edit incident"
                            aria-label={`Edit ${incident.title}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(incident)}
                            className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
                            title="Delete incident"
                            aria-label={`Delete ${incident.title}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card Layout */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {incidents.map((incident) => (
              <div
                key={incident._id}
                className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <Link
                    to={`/incidents/${incident._id}`}
                    className="text-base font-semibold text-slate-100 hover:text-blue-400"
                  >
                    {incident.title}
                  </Link>
                  <SeverityBadge severity={incident.severity} />
                </div>

                <p className="text-xs text-slate-400 line-clamp-2">
                  {incident.description}
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={incident.status} />
                  <EnvironmentBadge environment={incident.environment} />
                </div>

                <div className="flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs text-slate-400">
                  <span>Assigned: {incident.assignedTo || 'Unassigned'}</span>
                  <span>{formatDateTime(incident.createdAt)}</span>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <Link
                    to={`/incidents/${incident._id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </Link>
                  <Link
                    to={`/incidents/${incident._id}/edit`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(incident)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Incident"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.title}"? All timeline events and action items for this incident will also be removed.`
            : ''
        }
        confirmLabel="Delete Incident"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
