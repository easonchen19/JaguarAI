import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { Zap } from 'lucide-react'

export default function AuthPage() {
  const { signIn, signUp } = useAuth()
  const [mode,     setMode]     = useState('signin')   // 'signin' | 'signup'
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [name,     setName]     = useState('')
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState(null)
  const [msg,      setMsg]      = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setMsg(null)

    if (mode === 'signup') {
      const { error } = await signUp(email, password, name)
      if (error) setError(error.message)
      else setMsg('Check your email for a confirmation link.')
    } else {
      const { error } = await signIn(email, password)
      if (error) setError(error.message)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-jaguar-bg flex items-center justify-center px-4">
      {/* Background grid */}
      <div className="absolute inset-0 opacity-5"
        style={{ backgroundImage: 'linear-gradient(#00F5D4 1px, transparent 1px), linear-gradient(90deg, #00F5D4 1px, transparent 1px)', backgroundSize: '60px 60px' }}
      />

      <div className="w-full max-w-sm relative">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="w-10 h-10 rounded-xl bg-jaguar-cyan flex items-center justify-center">
            <Zap size={20} className="text-black" />
          </div>
          <span className="font-display text-2xl font-bold text-jaguar-text">
            Jaguar<span className="text-jaguar-cyan">.</span>ai
          </span>
        </div>

        <div className="card">
          <h1 className="font-display text-xl font-semibold text-jaguar-text mb-1">
            {mode === 'signin' ? 'Welcome back' : 'Create account'}
          </h1>
          <p className="text-sm text-jaguar-muted mb-6">
            {mode === 'signin' ? 'Sign in to your workspace' : 'Start raising smarter'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="label">Full name</label>
                <input className="input" type="text" placeholder="Your name"
                  value={name} onChange={e => setName(e.target.value)} required />
              </div>
            )}
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" placeholder="you@example.com"
                value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div>
              <label className="label">Password</label>
              <input className="input" type="password" placeholder="••••••••"
                value={password} onChange={e => setPassword(e.target.value)} required />
            </div>

            {error && (
              <p className="text-red-400 text-xs border border-red-900 bg-red-950 rounded-lg px-3 py-2">
                {error}
              </p>
            )}
            {msg && (
              <p className="text-jaguar-cyan text-xs border border-jaguar-cyan border-opacity-30 bg-jaguar-dim rounded-lg px-3 py-2">
                {msg}
              </p>
            )}

            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? 'Loading...' : mode === 'signin' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <p className="text-center text-sm text-jaguar-muted mt-5">
            {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
            <button className="text-jaguar-cyan hover:underline"
              onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(null); setMsg(null) }}>
              {mode === 'signin' ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
