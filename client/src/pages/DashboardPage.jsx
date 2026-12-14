import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  Flame,
  SearchCheck,
  CheckCircle2,
  Clock,
  PlusCircle,
  ArrowRight,
  RefreshCw,
  BarChart3,
  PieChart as PieChartIcon
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  PieChart,
  Pie
} from 'recharts'
import { getDashboardStats, getIncidents } from '../api/incidentsApi'
import {
  SEVERITIES,
  SEVERITY_META,
  STATUS_META
} from '../constants/incidentOptions'
import {
  formatDateTime,
  formatResolutionTime,
  getErrorMessage
} from '../utils/formatters'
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

function CustomChartTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null
  const item = payload[0]
  return (
    <div className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs shadow-xl">
      <p className="font-semibold text-slate-100">{label || item.name}</p>
      <p className="mt-0.5 text-slate-300">
        Incidents:{' '}
        <span className="font-semibold text-blue-400">{item.value}</span>
      </p>
    </div>
  )
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [recentIncidents, setRecentIncidents] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  const fetchDashboardData = useCallback(async ({ silent = false } = {}) => {
    try {
      if (silent) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }
      setError('')

      const [statsRes, incidentsRes] = await Promise.all([
        getDashboardStats(),
        getIncidents()
      ])

      setStats(statsRes.data)
      setRecentIncidents((incidentsRes.data || []).slice(0, 6))
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard data.'))
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const [statsRes, incidentsRes] = await Promise.all([
          getDashboardStats(),
          getIncidents()
        ])
        if (cancelled) return
        setStats(statsRes.data)
        setRecentIncidents((incidentsRes.data || []).slice(0, 6))
        setError('')
      } catch (err) {
        if (cancelled) return
        setError(getErrorMessage(err, 'Failed to load dashboard data.'))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  const severityChartData = useMemo(() => {
    const rawStats = stats?.severityStats || []
    const countMap = new Map(rawStats.map((entry) => [entry._id, entry.count]))

    return SEVERITIES.map((sev) => ({
      severity: sev,
      count: countMap.get(sev) || 0,
      color: SEVERITY_META[sev]?.chartColor || '#3b82f6'
    }))
  }, [stats])

  const statusDistribution = useMemo(() => {
    if (!stats) return []
    return [
      {
        name: 'Open',
        value: stats.openIncidents || 0,
        color: STATUS_META.Open.chartColor
      },
      {
        name: 'Investigating',
        value: stats.investigatingIncidents || 0,
        color: STATUS_META.Investigating.chartColor
      },
      {
        name: 'Resolved',
        value: stats.resolvedIncidents || 0,
        color: STATUS_META.Resolved.chartColor
      },
      {
        name: 'Closed',
        value: stats.closedIncidents || 0,
        color: STATUS_META.Closed.chartColor
      }
    ]
  }, [stats])

  const nonZeroStatuses = useMemo(
    () => statusDistribution.filter((entry) => entry.value > 0),
    [statusDistribution]
  )

  if (loading) {
    return <LoadingState message="Loading dashboard metrics..." />
  }

  if (error) {
    return (
      <ErrorState
        title="Dashboard unavailable"
        message={error}
        onRetry={() => fetchDashboardData()}
      />
    )
  }

  const statCards = [
    {
      label: 'Total Incidents',
      value: stats?.totalIncidents ?? 0,
      sublabel: `${stats?.closedIncidents ?? 0} closed`,
      icon: AlertTriangle,
      iconBg: 'bg-blue-500/15 text-blue-400 border-blue-500/25'
    },
    {
      label: 'Open',
      value: stats?.openIncidents ?? 0,
      sublabel: 'Awaiting triage',
      icon: Flame,
      iconBg: 'bg-rose-500/15 text-rose-400 border-rose-500/25'
    },
    {
      label: 'Investigating',
      value: stats?.investigatingIncidents ?? 0,
      sublabel: 'Active response',
      icon: SearchCheck,
      iconBg: 'bg-amber-500/15 text-amber-400 border-amber-500/25'
    },
    {
      label: 'Resolved',
      value: stats?.resolvedIncidents ?? 0,
      sublabel: 'Service restored',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25'
    },
    {
      label: 'Avg Resolution Time',
      value: formatResolutionTime(stats?.averageResolutionTime),
      sublabel: 'Mean time to resolve',
      icon: Clock,
      iconBg: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/25'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            Operations Overview
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Real-time incident volume, severity breakdown, and resolution performance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => fetchDashboardData({ silent: true })}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-60 transition-colors"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? 'animate-spin text-blue-400' : ''}`}
            />
            Refresh
          </button>

          <Link
            to="/incidents/new"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition-colors"
          >
            <PlusCircle className="h-4 w-4" />
            Create Incident
          </Link>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.label}
              className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  {card.label}
                </span>
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border ${card.iconBg}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">{card.sublabel}</p>
            </div>
          )
        })}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Incidents by Severity */}
        <section className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-blue-400" />
              <h3 className="text-base font-semibold text-slate-100">
                Incidents by Severity
              </h3>
            </div>
            <span className="text-xs text-slate-400">P1 – P4</span>
          </div>

          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart
                data={severityChartData}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="severity"
                  stroke="#94a3b8"
                  fontSize={12}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  stroke="#94a3b8"
                  fontSize={12}
                  tickLine={false}
                />
                <Tooltip
                  content={<CustomChartTooltip />}
                  cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={52}>
                  {severityChartData.map((entry) => (
                    <Cell key={entry.severity} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Incident Status Distribution */}
        <section className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2">
              <PieChartIcon className="h-5 w-5 text-blue-400" />
              <h3 className="text-base font-semibold text-slate-100">
                Status Distribution
              </h3>
            </div>
            <span className="text-xs text-slate-400">
              {stats?.totalIncidents ?? 0} total
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
            <div className="h-56 w-full">
              {nonZeroStatuses.length === 0 ? (
                <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-slate-800 text-xs text-slate-500">
                  No incidents to chart yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <PieChart>
                    <Pie
                      data={nonZeroStatuses}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {nonZeroStatuses.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="space-y-3">
              {statusDistribution.map((item) => {
                const pct =
                  stats?.totalIncidents > 0
                    ? Math.round((item.value / stats.totalIncidents) * 100)
                    : 0
                return (
                  <div
                    key={item.name}
                    className="flex items-center justify-between rounded-lg border border-slate-800/70 bg-slate-950/60 px-3 py-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-sm font-medium text-slate-200">
                        {item.name}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-semibold text-white">
                        {item.value}
                      </span>
                      <span className="ml-1.5 text-xs text-slate-500">
                        ({pct}%)
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Recent Incidents */}
      <section className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              Recent Incidents
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Latest reported incidents ordered by creation date.
            </p>
          </div>
          <Link
            to="/incidents"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-4">
          {recentIncidents.length === 0 ? (
            <EmptyState
              title="No incidents reported yet"
              description="Create your first incident to begin tracking response timelines and postmortems."
              action={
                <Link
                  to="/incidents/new"
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
                >
                  <PlusCircle className="h-4 w-4" />
                  Create Incident
                </Link>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-3 pr-4">Title</th>
                    <th className="px-3 py-3">Severity</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Environment</th>
                    <th className="px-3 py-3">Assigned</th>
                    <th className="py-3 pl-3 text-right">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {recentIncidents.map((incident) => (
                    <tr
                      key={incident._id}
                      className="hover:bg-slate-800/35 transition-colors"
                    >
                      <td className="py-3.5 pr-4">
                        <Link
                          to={`/incidents/${incident._id}`}
                          className="font-medium text-slate-100 hover:text-blue-400 transition-colors line-clamp-1"
                        >
                          {incident.title}
                        </Link>
                      </td>
                      <td className="px-3 py-3.5">
                        <SeverityBadge severity={incident.severity} />
                      </td>
                      <td className="px-3 py-3.5">
                        <StatusBadge status={incident.status} />
                      </td>
                      <td className="px-3 py-3.5">
                        <EnvironmentBadge environment={incident.environment} />
                      </td>
                      <td className="px-3 py-3.5 text-slate-300">
                        {incident.assignedTo || 'Unassigned'}
                      </td>
                      <td className="py-3.5 pl-3 text-right text-xs text-slate-400 whitespace-nowrap">
                        {formatDateTime(incident.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
