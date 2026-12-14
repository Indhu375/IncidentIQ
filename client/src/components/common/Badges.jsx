import {
  SEVERITY_META,
  STATUS_META,
  ENVIRONMENT_META,
  PRIORITY_META
} from '../../constants/incidentOptions'

export function SeverityBadge({ severity }) {
  const meta = SEVERITY_META[severity] || {
    shortLabel: severity || 'N/A',
    badgeClass: 'bg-slate-700/40 text-slate-300 border-slate-600/40',
    dotClass: 'bg-slate-400'
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
      {meta.shortLabel}
    </span>
  )
}

export function StatusBadge({ status }) {
  const meta = STATUS_META[status] || {
    label: status || 'Unknown',
    badgeClass: 'bg-slate-700/40 text-slate-300 border-slate-600/40'
  }

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  )
}

export function EnvironmentBadge({ environment }) {
  const meta = ENVIRONMENT_META[environment] || {
    badgeClass: 'bg-slate-700/40 text-slate-300 border-slate-600/40'
  }

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${meta.badgeClass}`}
    >
      {environment || 'Production'}
    </span>
  )
}

export function PriorityBadge({ priority }) {
  const meta = PRIORITY_META[priority] || {
    badgeClass: 'bg-slate-700/40 text-slate-300 border-slate-600/40'
  }

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
    >
      {priority || 'Medium'}
    </span>
  )
}
