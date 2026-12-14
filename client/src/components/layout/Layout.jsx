import { useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  AlertTriangle,
  PlusCircle,
  ShieldAlert,
  Menu,
  X,
  Activity
} from 'lucide-react'

const navItems = [
  {
    to: '/',
    label: 'Dashboard',
    icon: LayoutDashboard,
    end: true
  },
  {
    to: '/incidents',
    label: 'Incidents',
    icon: AlertTriangle,
    end: false
  },
  {
    to: '/incidents/new',
    label: 'Report Incident',
    icon: PlusCircle,
    end: true
  }
]

function SidebarContent({ onNavigate }) {
  return (
    <div className="flex h-full flex-col bg-slate-900/95 border-r border-slate-800/80">
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-800/80">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-400">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <div>
          <span className="text-base font-bold tracking-tight text-white">
            IncidentIQ
          </span>
          <p className="text-[11px] font-medium text-slate-400">
            Response & Postmortems
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Sidebar">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Operations
        </p>
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600/15 text-blue-400 border border-blue-500/25'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100 border border-transparent'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      {/* Footer status */}
      <div className="border-t border-slate-800/80 p-4">
        <div className="rounded-lg bg-slate-950/70 border border-slate-800/80 p-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
            <Activity className="h-3.5 w-3.5 text-blue-400" />
            <span>Incident Command</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            Connected to IncidentIQ API
          </p>
        </div>
      </div>
    </div>
  )
}

export default function Layout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const location = useLocation()

  const getPageTitle = () => {
    if (location.pathname === '/') return 'Overview Dashboard'
    if (location.pathname === '/incidents') return 'Incident Directory'
    if (location.pathname === '/incidents/new') return 'Report New Incident'
    if (location.pathname.endsWith('/edit')) return 'Edit Incident'
    if (location.pathname.startsWith('/incidents/')) return 'Incident Details'
    return 'IncidentIQ'
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        <SidebarContent />
      </aside>

      {/* Mobile drawer overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 h-full w-64 max-w-[80vw]">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent onNavigate={() => setMobileMenuOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-800/80 bg-slate-950/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:bg-slate-800 hover:text-white lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="truncate text-sm font-semibold text-slate-200 sm:text-base">
              {getPageTitle()}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/incidents/new"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-500 transition-colors sm:text-sm"
            >
              <PlusCircle className="h-4 w-4" />
              <span className="hidden sm:inline">New Incident</span>
              <span className="sm:hidden">Report</span>
            </Link>
          </div>
        </header>

        {/* Page body */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  )
}
