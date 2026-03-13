import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import {
  LayoutDashboard, MessageSquare, Network,
  FileText, LogOut, Zap
} from 'lucide-react'

const NAV = [
  { to: '/',        label: 'Dashboard', Icon: LayoutDashboard, end: true },
  { to: '/chat',    label: 'Jaguar AI',  Icon: MessageSquare },
  { to: '/network', label: 'Network',    Icon: Network },
  { to: '/docs',    label: 'Documents',  Icon: FileText },
]

export default function Layout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/auth')
  }

  return (
    <div className="flex min-h-screen">
      {/* ── Sidebar ── */}
      <aside className="w-56 shrink-0 bg-jaguar-card border-r border-jaguar-border flex flex-col">
        {/* Logo */}
        <div className="px-5 py-5 border-b border-jaguar-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-jaguar-cyan flex items-center justify-center">
              <Zap size={16} className="text-black" />
            </div>
            <span className="font-display font-700 text-lg tracking-tight text-jaguar-text">
              Jaguar<span className="text-jaguar-cyan">.</span>ai
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV.map(({ to, label, Icon, end }) => (
            <NavLink
              key={to} to={to} end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 ` +
                (isActive
                  ? 'bg-jaguar-dim text-jaguar-cyan font-medium'
                  : 'text-jaguar-muted hover:text-jaguar-text hover:bg-jaguar-dim')
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={16} className={isActive ? 'text-jaguar-cyan' : ''} />
                  <span style={{ fontFamily: 'Syne, sans-serif' }}>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User + logout */}
        <div className="px-3 py-4 border-t border-jaguar-border">
          <div className="px-3 py-2 mb-1">
            <p className="text-xs text-jaguar-muted truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm
                       text-jaguar-muted hover:text-jaguar-text hover:bg-jaguar-dim transition-all"
          >
            <LogOut size={16} />
            <span style={{ fontFamily: 'Syne, sans-serif' }}>Sign out</span>
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
