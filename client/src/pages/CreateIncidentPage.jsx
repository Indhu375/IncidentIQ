import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { createIncident } from '../api/incidentsApi'
import { getErrorMessage } from '../utils/formatters'
import { useToast } from '../context/ToastContext'
import IncidentForm from '../components/incidents/IncidentForm'

export default function CreateIncidentPage() {
  const navigate = useNavigate()
  const toast = useToast()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const handleCreate = async (payload) => {
    try {
      setIsSubmitting(true)
      setSubmitError('')

      const result = await createIncident(payload)
      toast.success('Incident created successfully.')

      if (result?.data?._id) {
        navigate(`/incidents/${result.data._id}`)
      } else {
        navigate('/incidents')
      }
    } catch (error) {
      const msg = getErrorMessage(error, 'Failed to create incident.')
      setSubmitError(msg)
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to="/incidents"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Incidents
        </Link>
        <h2 className="mt-2 text-xl font-bold tracking-tight text-white sm:text-2xl">
          Report New Incident
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Log an operational incident to begin tracking response, timelines, and follow-up actions.
        </p>
      </div>

      <div className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-5 sm:p-6">
        <IncidentForm
          mode="create"
          onSubmit={handleCreate}
          onCancel={() => navigate('/incidents')}
          isSubmitting={isSubmitting}
          submitError={submitError}
        />
      </div>
    </div>
  )
}
