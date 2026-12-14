import { useState } from 'react'
import { Loader2, Save, AlertCircle } from 'lucide-react'
import {
  SEVERITIES,
  STATUSES,
  ENVIRONMENTS,
  SEVERITY_META
} from '../../constants/incidentOptions'

const DEFAULT_VALUES = {
  title: '',
  description: '',
  severity: 'P2',
  status: 'Open',
  assignedTo: '',
  environment: 'Production',
  rootCause: '',
  resolution: ''
}

const buildFormValues = (initialValues) => {
  if (!initialValues) return DEFAULT_VALUES
  return {
    title: initialValues.title || '',
    description: initialValues.description || '',
    severity: initialValues.severity || 'P2',
    status: initialValues.status || 'Open',
    assignedTo:
      initialValues.assignedTo && initialValues.assignedTo !== 'Unassigned'
        ? initialValues.assignedTo
        : '',
    environment: initialValues.environment || 'Production',
    rootCause: initialValues.rootCause || '',
    resolution: initialValues.resolution || ''
  }
}

export default function IncidentForm({
  mode = 'create',
  initialValues = null,
  onSubmit,
  onCancel,
  isSubmitting = false,
  submitError = ''
}) {
  const [form, setForm] = useState(() => buildFormValues(initialValues))
  const [errors, setErrors] = useState({})

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const validate = () => {
    const nextErrors = {}

    if (!form.title.trim()) {
      nextErrors.title = 'Incident title is required.'
    } else if (form.title.trim().length < 3) {
      nextErrors.title = 'Title must be at least 3 characters.'
    }

    if (!form.description.trim()) {
      nextErrors.description = 'Incident description is required.'
    }

    if (!SEVERITIES.includes(form.severity)) {
      nextErrors.severity = 'Please select a valid severity.'
    }

    if (!STATUSES.includes(form.status)) {
      nextErrors.status = 'Please select a valid status.'
    }

    if (!ENVIRONMENTS.includes(form.environment)) {
      nextErrors.environment = 'Please select a valid environment.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      severity: form.severity,
      status: form.status,
      assignedTo: form.assignedTo.trim() || 'Unassigned',
      environment: form.environment
    }

    if (mode === 'edit') {
      payload.rootCause = form.rootCause.trim()
      payload.resolution = form.resolution.trim()
    }

    // Automatically manage resolvedAt based on status transitions so dashboard resolution metrics stay accurate
    const isResolvedStatus =
      form.status === 'Resolved' || form.status === 'Closed'

    if (isResolvedStatus) {
      payload.resolvedAt =
        initialValues?.resolvedAt || new Date().toISOString()
    } else {
      payload.resolvedAt = null
    }

    await onSubmit(payload)
  }

  const inputBaseClass =
    'w-full rounded-lg border bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 transition-colors'
  const normalBorder =
    'border-slate-700/80 focus:border-blue-500 focus:ring-blue-500/20'
  const errorBorder =
    'border-red-500/70 focus:border-red-500 focus:ring-red-500/20'

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {submitError && (
        <div className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Title */}
      <div>
        <label
          htmlFor="incident-title"
          className="mb-1.5 block text-sm font-medium text-slate-200"
        >
          Title <span className="text-red-400">*</span>
        </label>
        <input
          id="incident-title"
          name="title"
          type="text"
          value={form.title}
          onChange={handleChange}
          placeholder="e.g., Production payment gateway timeout"
          className={`${inputBaseClass} ${errors.title ? errorBorder : normalBorder}`}
        />
        {errors.title && (
          <p className="mt-1.5 text-xs text-red-400">{errors.title}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="incident-description"
          className="mb-1.5 block text-sm font-medium text-slate-200"
        >
          Description <span className="text-red-400">*</span>
        </label>
        <textarea
          id="incident-description"
          name="description"
          rows={4}
          value={form.description}
          onChange={handleChange}
          placeholder="Describe customer impact, affected services, and initial symptoms..."
          className={`${inputBaseClass} ${errors.description ? errorBorder : normalBorder}`}
        />
        {errors.description && (
          <p className="mt-1.5 text-xs text-red-400">{errors.description}</p>
        )}
      </div>

      {/* Classification Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {/* Severity */}
        <div>
          <label
            htmlFor="incident-severity"
            className="mb-1.5 block text-sm font-medium text-slate-200"
          >
            Severity <span className="text-red-400">*</span>
          </label>
          <select
            id="incident-severity"
            name="severity"
            value={form.severity}
            onChange={handleChange}
            className={`${inputBaseClass} ${errors.severity ? errorBorder : normalBorder}`}
          >
            {SEVERITIES.map((sev) => (
              <option key={sev} value={sev} className="bg-slate-900 text-slate-100">
                {SEVERITY_META[sev]?.label || sev}
              </option>
            ))}
          </select>
          {errors.severity && (
            <p className="mt-1.5 text-xs text-red-400">{errors.severity}</p>
          )}
        </div>

        {/* Status */}
        <div>
          <label
            htmlFor="incident-status"
            className="mb-1.5 block text-sm font-medium text-slate-200"
          >
            Status
          </label>
          <select
            id="incident-status"
            name="status"
            value={form.status}
            onChange={handleChange}
            className={`${inputBaseClass} ${errors.status ? errorBorder : normalBorder}`}
          >
            {STATUSES.map((st) => (
              <option key={st} value={st} className="bg-slate-900 text-slate-100">
                {st}
              </option>
            ))}
          </select>
          {errors.status && (
            <p className="mt-1.5 text-xs text-red-400">{errors.status}</p>
          )}
        </div>

        {/* Assigned Person */}
        <div>
          <label
            htmlFor="incident-assignedTo"
            className="mb-1.5 block text-sm font-medium text-slate-200"
          >
            Assigned Person
          </label>
          <input
            id="incident-assignedTo"
            name="assignedTo"
            type="text"
            value={form.assignedTo}
            onChange={handleChange}
            placeholder="e.g., Alex Morgan (leave blank for Unassigned)"
            className={`${inputBaseClass} ${normalBorder}`}
          />
        </div>

        {/* Environment */}
        <div>
          <label
            htmlFor="incident-environment"
            className="mb-1.5 block text-sm font-medium text-slate-200"
          >
            Environment
          </label>
          <select
            id="incident-environment"
            name="environment"
            value={form.environment}
            onChange={handleChange}
            className={`${inputBaseClass} ${errors.environment ? errorBorder : normalBorder}`}
          >
            {ENVIRONMENTS.map((env) => (
              <option key={env} value={env} className="bg-slate-900 text-slate-100">
                {env}
              </option>
            ))}
          </select>
          {errors.environment && (
            <p className="mt-1.5 text-xs text-red-400">{errors.environment}</p>
          )}
        </div>
      </div>

      {/* Postmortem fields in edit mode */}
      {mode === 'edit' && (
        <div className="space-y-5 border-t border-slate-800 pt-6">
          <div>
            <h3 className="text-sm font-semibold text-slate-200">
              Postmortem & Resolution
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Document the underlying cause and how the incident was mitigated.
            </p>
          </div>

          <div>
            <label
              htmlFor="incident-rootCause"
              className="mb-1.5 block text-sm font-medium text-slate-200"
            >
              Root Cause
            </label>
            <textarea
              id="incident-rootCause"
              name="rootCause"
              rows={3}
              value={form.rootCause}
              onChange={handleChange}
              placeholder="Explain the technical root cause identified during investigation..."
              className={`${inputBaseClass} ${normalBorder}`}
            />
          </div>

          <div>
            <label
              htmlFor="incident-resolution"
              className="mb-1.5 block text-sm font-medium text-slate-200"
            >
              Resolution Details
            </label>
            <textarea
              id="incident-resolution"
              name="resolution"
              rows={3}
              value={form.resolution}
              onChange={handleChange}
              placeholder="Describe the fix applied to restore normal service..."
              className={`${inputBaseClass} ${normalBorder}`}
            />
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-800 pt-5">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-50 transition-colors"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 disabled:opacity-60 transition-colors"
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {isSubmitting
            ? mode === 'edit'
              ? 'Saving Changes...'
              : 'Creating Incident...'
            : mode === 'edit'
              ? 'Save Changes'
              : 'Create Incident'}
        </button>
      </div>
    </form>
  )
}
