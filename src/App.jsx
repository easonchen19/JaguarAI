import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import Layout      from './components/Layout'
import AuthPage    from './pages/AuthPage'
import Dashboard   from './pages/Dashboard'
import ChatPage    from './pages/ChatPage'
import NetworkPage from './pages/NetworkPage'
import DocsPage    from './pages/DocsPage'

function Protected({ children }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex gap-1.5">
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </div>
    </div>
  )
  return user ? children : <Navigate to="/auth" replace />
}

export default function App() {
  const { user } = useAuth()

  return (
    <Routes>
      <Route path="/auth" element={user ? <Navigate to="/" replace /> : <AuthPage />} />
      <Route path="/" element={<Protected><Layout /></Protected>}>
        <Route index          element={<Dashboard />} />
        <Route path="chat"    element={<ChatPage />} />
        <Route path="network" element={<NetworkPage />} />
        <Route path="docs"    element={<DocsPage />} />
      </Route>
    </Routes>
  )
}
