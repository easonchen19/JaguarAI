import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { MessageSquare, Network, FileText, ArrowRight, Zap } from 'lucide-react'

const QUICK_ACTIONS = [
  {
    icon: MessageSquare,
    title: 'Ask Jaguar AI',
    desc: 'Get investor recommendations, draft emails, build strategy',
    to: '/chat',
    color: 'text-jaguar-cyan',
    border: 'hover:border-jaguar-cyan',
  },
  {
    icon: Network,
    title: 'Network Graph',
    desc: 'Find warm intro paths to any investor',
    to: '/network',
    color: 'text-jaguar-amber',
    border: 'hover:border-jaguar-amber',
  },
  {
    icon: FileText,
    title: 'Upload Documents',
    desc: 'Store your pitch deck, financials, and more',
    to: '/docs',
    color: 'text-blue-400',
    border: 'hover:border-blue-400',
  },
]

const SUGGESTIONS = [
  'Who are the top 20 pre-seed AI investors I should target?',
  'Find my shortest path to Naval Ravikant',
  'Draft a cold email to Sarah Guo at Conviction',
  'What should my SAFE terms be for a $1.5M raise?',
]

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const firstName = user?.user_metadata?.full_name?.split(' ')[0] || 'Founder'

  return (
    <div className="page-enter p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-10">
        <p className="text-jaguar-muted text-sm font-mono mb-1">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
        <h1 className="font-display text-3xl font-bold text-jaguar-text">
          Good morning, {firstName}<span className="text-jaguar-cyan">.</span>
        </h1>
        <p className="text-jaguar-muted mt-1 text-sm">Your fundraising command center.</p>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        {QUICK_ACTIONS.map(({ icon: Icon, title, desc, to, color, border }) => (
          <button key={to} onClick={() => navigate(to)}
            className={`card text-left glow-border transition-all duration-200 border ${border} group`}>
            <Icon size={22} className={`${color} mb-3`} />
            <h3 className="font-display font-semibold text-jaguar-text mb-1">{title}</h3>
            <p className="text-jaguar-muted text-xs leading-relaxed">{desc}</p>
            <div className={`flex items-center gap-1 mt-3 text-xs ${color} opacity-0 group-hover:opacity-100 transition-opacity`}>
              <span style={{ fontFamily: 'Syne, sans-serif' }}>Open</span>
              <ArrowRight size={12} />
            </div>
          </button>
        ))}
      </div>

      {/* Try asking */}
      <div>
        <p className="label mb-3">Try asking Jaguar AI</p>
        <div className="space-y-2">
          {SUGGESTIONS.map(s => (
            <button key={s}
              onClick={() => navigate('/chat', { state: { prompt: s } })}
              className="w-full text-left px-4 py-3 rounded-lg bg-jaguar-card border border-jaguar-border
                         hover:border-jaguar-muted text-sm text-jaguar-muted hover:text-jaguar-text
                         transition-all duration-150 flex items-center justify-between group"
            >
              <span className="font-mono text-xs">{s}</span>
              <ArrowRight size={14} className="shrink-0 opacity-0 group-hover:opacity-60 transition-opacity" />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
