import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { getIncidentById, updateIncident } from '../api/incidentsApi'
import { getErrorMessage } from '../utils/formatters'
import { LoadingState, ErrorState } from '../components/common/StateViews'
import IncidentForm from '../components/incidents/IncidentForm'
import { useToast } from '../context/ToastContext'

export default function EditIncidentPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()

  const [incident, setIncident] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const fetchIncident = useCallback(async () => {
    try {
      setLoading(true)
      setLoadError('')
      const result = await getIncidentById(id)
      setIncident(result.data)
    } catch (err) {
      setLoadError(getErrorMessage(err, 'Failed to load incident for editing.'))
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
        setLoadError('')
      } catch (err) {
        if (cancelled) return
        setLoadError(getErrorMessage(err, 'Failed to load incident for editing.'))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [id])

  const handleUpdate = async (payload) => {
    try {
      setIsSubmitting(true)
      setSubmitError('')
      await updateIncident(id, payload)
      toast.success('Incident updated successfully.')
      navigate(`/incidents/${id}`)
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to update incident.')
      setSubmitError(msg)
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return <LoadingState message="Loading incident..." />
  }

  if (loadError || !incident) {
    return (
      <ErrorState
        title="Unable to edit incident"
        message={loadError || 'Incident not found.'}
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
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to={`/incidents/${id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Incident Details
        </Link>
        <h2 className="mt-2 text-xl font-bold tracking-tight text-white sm:text-2xl">
          Edit Incident
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Update incident status, severity, owner, root cause, or resolution details.
        </p>
      </div>

      <div className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-5 sm:p-6">
        <IncidentForm
          key={incident._id}
          mode="edit"
          initialValues={incident}
          onSubmit={handleUpdate}
          onCancel={() => navigate(`/incidents/${id}`)}
          isSubmitting={isSubmitting}
          submitError={submitError}
        />
      </div>
    </div>
  )
}
