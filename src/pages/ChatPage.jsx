import { useState, useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'
import { Send, Plus, Zap } from 'lucide-react'

const API_URL = '/api/chat'

function TypingIndicator() {
  return (
    <div className="flex items-start gap-3">
      <div className="w-7 h-7 rounded-lg bg-jaguar-cyan flex items-center justify-center shrink-0 mt-0.5">
        <Zap size={13} className="text-black" />
      </div>
      <div className="card px-4 py-3 flex gap-1.5 items-center">
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </div>
    </div>
  )
}

function Message({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <div className={`msg-enter flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-lg bg-jaguar-cyan flex items-center justify-center shrink-0 mt-0.5">
          <Zap size={13} className="text-black" />
        </div>
      )}
      <div className={`max-w-[78%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap
        ${isUser
          ? 'bg-jaguar-dim text-jaguar-text ml-auto'
          : 'bg-jaguar-card border border-jaguar-border text-jaguar-text'
        }`}
        style={{ fontFamily: 'DM Sans, sans-serif' }}
      >
        {msg.content}
      </div>
    </div>
  )
}

export default function ChatPage() {
  const { user } = useAuth()
  const location  = useLocation()
  const bottomRef = useRef(null)
  const inputRef  = useRef(null)

  const [sessionId]  = useState(() => crypto.randomUUID())
  const [messages,  setMessages]  = useState([])
  const [input,     setInput]     = useState('')
  const [loading,   setLoading]   = useState(false)

  // Pre-fill prompt from dashboard suggestion
  useEffect(() => {
    if (location.state?.prompt) {
      setInput(location.state.prompt)
      inputRef.current?.focus()
    }
  }, [location.state])

  // Load chat history
  useEffect(() => {
    if (!user) return
    supabase
      .from('chat_messages')
      .select('*')
      .eq('user_id', user.id)
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true })
      .then(({ data }) => { if (data?.length) setMessages(data) })
  }, [user, sessionId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function saveMessage(role, content) {
    if (!user) return
    await supabase.from('chat_messages').insert({
      user_id: user.id, session_id: sessionId, role, content
    })
  }

  async function sendMessage(e) {
    e?.preventDefault()
    const text = input.trim()
    if (!text || loading) return

    const userMsg = { role: 'user', content: text }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    await saveMessage('user', text)

    // Build messages array for API (last 20 for context window)
    const history = [...messages, userMsg]
      .slice(-20)
      .map(m => ({ role: m.role, content: m.content }))

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      })

      if (!res.ok) throw new Error(`API error ${res.status}`)
      const data = await res.json()

      const reply = data.content?.[0]?.text || 'No response'
      const assistantMsg = { role: 'assistant', content: reply }
      setMessages(prev => [...prev, assistantMsg])
      await saveMessage('assistant', reply)
    } catch (err) {
      const errMsg = { role: 'assistant', content: `Error: ${err.message}. Make sure ANTHROPIC_API_KEY is set in Vercel.` }
      setMessages(prev => [...prev, errMsg])
    } finally {
      setLoading(false)
    }
  }

  function newSession() {
    setMessages([])
    setInput('')
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="px-6 py-4 border-b border-jaguar-border flex items-center justify-between shrink-0">
        <div>
          <h2 className="font-display font-semibold text-jaguar-text">Jaguar AI</h2>
          <p className="text-jaguar-muted text-xs">Judgment at Scale</p>
        </div>
        <button onClick={newSession} className="btn-ghost flex items-center gap-2 text-xs">
          <Plus size={14} /> New chat
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center pb-20">
            <div className="w-14 h-14 rounded-2xl bg-jaguar-cyan flex items-center justify-center mb-4">
              <Zap size={26} className="text-black" />
            </div>
            <h3 className="font-display text-xl font-semibold text-jaguar-text mb-2">
              Ask Jaguar AI anything
            </h3>
            <p className="text-jaguar-muted text-sm max-w-sm">
              Investor targeting, warm intros, email drafts, pitch feedback — all with founder-level judgment.
            </p>
          </div>
        )}
        {messages.map((m, i) => <Message key={i} msg={m} />)}
        {loading && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-6 py-4 border-t border-jaguar-border shrink-0">
        <form onSubmit={sendMessage} className="flex gap-3">
          <input
            ref={inputRef}
            className="input flex-1"
            placeholder="Ask about investors, intros, strategy..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage(e)}
            disabled={loading}
          />
          <button type="submit" className="btn-primary px-4" disabled={loading || !input.trim()}>
            <Send size={16} />
          </button>
        </form>
        <p className="text-jaguar-muted text-xs mt-2 text-center font-mono">
          Shift+Enter for new line · conversations saved automatically
        </p>
      </div>
    </div>
  )
}
