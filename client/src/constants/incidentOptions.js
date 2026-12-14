export const SEVERITIES = ['P1', 'P2', 'P3', 'P4']

export const STATUSES = ['Open', 'Investigating', 'Resolved', 'Closed']

export const ENVIRONMENTS = ['Production', 'Staging', 'Development']

export const PRIORITIES = ['High', 'Medium', 'Low']

export const SEVERITY_META = {
  P1: {
    label: 'P1 — Critical',
    shortLabel: 'P1',
    badgeClass: 'bg-red-500/15 text-red-400 border-red-500/30',
    dotClass: 'bg-red-400',
    chartColor: '#ef4444'
  },
  P2: {
    label: 'P2 — High',
    shortLabel: 'P2',
    badgeClass: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
    dotClass: 'bg-orange-400',
    chartColor: '#f97316'
  },
  P3: {
    label: 'P3 — Medium',
    shortLabel: 'P3',
    badgeClass: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    dotClass: 'bg-amber-400',
    chartColor: '#eab308'
  },
  P4: {
    label: 'P4 — Low',
    shortLabel: 'P4',
    badgeClass: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    dotClass: 'bg-blue-400',
    chartColor: '#3b82f6'
  }
}

export const STATUS_META = {
  Open: {
    label: 'Open',
    badgeClass: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    chartColor: '#f43f5e'
  },
  Investigating: {
    label: 'Investigating',
    badgeClass: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    chartColor: '#f59e0b'
  },
  Resolved: {
    label: 'Resolved',
    badgeClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    chartColor: '#10b981'
  },
  Closed: {
    label: 'Closed',
    badgeClass: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
    chartColor: '#64748b'
  }
}

export const ENVIRONMENT_META = {
  Production: {
    badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
  },
  Staging: {
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
  },
  Development: {
    badgeClass: 'bg-slate-700/40 text-slate-300 border-slate-600/50'
  }
}

export const PRIORITY_META = {
  High: {
    badgeClass: 'bg-red-500/15 text-red-400 border-red-500/30'
  },
  Medium: {
    badgeClass: 'bg-amber-500/15 text-amber-400 border-amber-500/30'
  },
  Low: {
    badgeClass: 'bg-blue-500/15 text-blue-400 border-blue-500/30'
  }
}
