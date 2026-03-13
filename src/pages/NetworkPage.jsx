import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'
import { Search, Plus, Trash2, Network, ChevronRight } from 'lucide-react'

// ── Mini SVG graph renderer ──────────────────────────────────
function PathGraph({ nodes }) {
  if (!nodes || nodes.length < 2) return null

  const W = 480, H = 140
  const step = W / (nodes.length - 1 + 0.001)

  const pts = nodes.map((n, i) => ({
    x: nodes.length === 1 ? W / 2 : Math.round(i * step),
    y: H / 2,
    ...n,
  }))

  const colors = ['#7F77DD', '#00F5D4', '#F5A623', '#378ADD', '#1D9E75']

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 140 }}>
      {/* Edges */}
      {pts.slice(0, -1).map((p, i) => (
        <line key={i} x1={p.x} y1={p.y} x2={pts[i + 1].x} y2={pts[i + 1].y}
          stroke="#2A2A2A" strokeWidth="2" strokeDasharray="5 4" />
      ))}
      {/* Nodes */}
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={i === 0 || i === pts.length - 1 ? 22 : 18}
            fill="#111" stroke={colors[i % colors.length]} strokeWidth="1.5" />
          <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize="9"
            fill={colors[i % colors.length]} fontFamily="Syne, sans-serif" fontWeight="600">
            {(p.name || '').split(' ')[0].slice(0, 8)}
          </text>
          <text x={p.x} y={p.y + H / 2 - 8} textAnchor="middle" fontSize="8"
            fill="#555" fontFamily="DM Sans, sans-serif">
            {(p.role || '').slice(0, 14)}
          </text>
        </g>
      ))}
    </svg>
  )
}

// ── Add Path Modal ───────────────────────────────────────────
function AddPathModal({ onClose, onSave }) {
  const [target, setTarget] = useState('')
  const [hops,   setHops]   = useState(2)
  const [strength, setStrength] = useState('strong')
  const [notes,  setNotes]  = useState('')
  const [nodeInputs, setNodeInputs] = useState([
    { name: '', role: '', connection: '' },
    { name: '', role: '', connection: '' },
  ])

  function updateNode(i, field, val) {
    setNodeInputs(prev => prev.map((n, idx) => idx === i ? { ...n, [field]: val } : n))
  }

  function addNode() {
    setNodeInputs(prev => [...prev, { name: '', role: '', connection: '' }])
  }

  async function handleSave() {
    if (!target) return
    await onSave({
      target_name: target,
      path_nodes:  nodeInputs.filter(n => n.name),
      hops,
      strength,
      notes,
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-jaguar-card border border-jaguar-border rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
        <h3 className="font-display font-semibold text-jaguar-text mb-5">Add Intro Path</h3>

        <div className="space-y-4">
          <div>
            <label className="label">Target investor</label>
            <input className="input" placeholder="e.g. Naval Ravikant"
              value={target} onChange={e => setTarget(e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Hops</label>
              <input className="input" type="number" min={1} max={5}
                value={hops} onChange={e => setHops(+e.target.value)} />
            </div>
            <div>
              <label className="label">Strength</label>
              <select className="input" value={strength} onChange={e => setStrength(e.target.value)}>
                <option value="direct">Direct</option>
                <option value="strong">Strong</option>
                <option value="medium">Medium</option>
                <option value="weak">Weak</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Path nodes (You → ... → Target)</label>
            <div className="space-y-2">
              {nodeInputs.map((n, i) => (
                <div key={i} className="flex gap-2">
                  <input className="input flex-1" placeholder={i === 0 ? 'You' : `Node ${i + 1}`}
                    value={n.name} onChange={e => updateNode(i, 'name', e.target.value)} />
                  <input className="input flex-1" placeholder="Role / context"
                    value={n.role} onChange={e => updateNode(i, 'role', e.target.value)} />
                </div>
              ))}
            </div>
            <button onClick={addNode}
              className="mt-2 text-xs text-jaguar-cyan hover:underline flex items-center gap-1">
              <Plus size={12} /> Add node
            </button>
          </div>

          <div>
            <label className="label">Notes</label>
            <textarea className="input" rows={2} placeholder="Why this path works..."
              value={notes} onChange={e => setNotes(e.target.value)} />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button className="btn-ghost flex-1" onClick={onClose}>Cancel</button>
          <button className="btn-primary flex-1" onClick={handleSave}>Save path</button>
        </div>
      </div>
    </div>
  )
}

// ── Main Page ────────────────────────────────────────────────
export default function NetworkPage() {
  const { user } = useAuth()
  const [paths,   setPaths]   = useState([])
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [selected, setSelected] = useState(null)

  useEffect(() => { fetchPaths() }, [user])

  async function fetchPaths() {
    if (!user) return
    setLoading(true)
    const { data } = await supabase
      .from('intro_paths')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    setPaths(data || [])
    setLoading(false)
  }

  async function savePath(pathData) {
    const { data } = await supabase
      .from('intro_paths')
      .insert({ ...pathData, user_id: user.id })
      .select().single()
    if (data) setPaths(prev => [data, ...prev])
  }

  async function deletePath(id) {
    await supabase.from('intro_paths').delete().eq('id', id)
    setPaths(prev => prev.filter(p => p.id !== id))
    if (selected?.id === id) setSelected(null)
  }

  const filtered = paths.filter(p =>
    p.target_name.toLowerCase().includes(search.toLowerCase())
  )

  const strengthColor = {
    direct: 'text-jaguar-cyan border-jaguar-cyan',
    strong: 'text-jaguar-amber border-jaguar-amber',
    medium: 'text-blue-400 border-blue-400',
    weak:   'text-jaguar-muted border-jaguar-muted',
  }

  return (
    <div className="page-enter flex h-screen overflow-hidden">
      {/* Left panel */}
      <div className="w-72 shrink-0 border-r border-jaguar-border flex flex-col">
        <div className="px-5 py-4 border-b border-jaguar-border">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-semibold text-jaguar-text">Network</h2>
            <button onClick={() => setShowAdd(true)}
              className="w-7 h-7 rounded-lg bg-jaguar-cyan flex items-center justify-center hover:bg-opacity-80 transition-all">
              <Plus size={14} className="text-black" />
            </button>
          </div>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-jaguar-muted" />
            <input className="input pl-8 text-xs" placeholder="Search targets..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-4 text-center text-jaguar-muted text-sm">Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="p-6 text-center">
              <Network size={28} className="text-jaguar-border mx-auto mb-2" />
              <p className="text-jaguar-muted text-xs">No paths yet. Add your first intro path.</p>
            </div>
          ) : (
            filtered.map(p => (
              <button key={p.id}
                onClick={() => setSelected(p)}
                className={`w-full text-left px-5 py-3.5 border-b border-jaguar-border transition-all
                  ${selected?.id === p.id ? 'bg-jaguar-dim' : 'hover:bg-jaguar-dim'}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-medium text-jaguar-text truncate">
                    {p.target_name}
                  </span>
                  <ChevronRight size={13} className="text-jaguar-muted shrink-0" />
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`tag text-[10px] ${strengthColor[p.strength] || 'text-jaguar-muted'}`}>
                    {p.strength}
                  </span>
                  <span className="text-jaguar-muted text-[10px] font-mono">{p.hops} hops</span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Detail panel */}
      <div className="flex-1 overflow-y-auto p-8">
        {!selected ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <Network size={40} className="text-jaguar-border mb-3" />
            <h3 className="font-display text-lg font-semibold text-jaguar-text mb-1">Select a path</h3>
            <p className="text-jaguar-muted text-sm">Or add a new intro path using the + button</p>
          </div>
        ) : (
          <div className="max-w-2xl">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-jaguar-text">
                  {selected.target_name}
                </h2>
                <div className="flex items-center gap-3 mt-2">
                  <span className={`tag ${strengthColor[selected.strength] || ''}`}>
                    {selected.strength}
                  </span>
                  <span className="text-jaguar-muted text-xs font-mono">
                    {selected.hops} hop{selected.hops !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>
              <button onClick={() => deletePath(selected.id)}
                className="text-jaguar-muted hover:text-red-400 transition-colors p-2">
                <Trash2 size={16} />
              </button>
            </div>

            {/* Graph viz */}
            <div className="card mb-6">
              <p className="label mb-3">Intro path</p>
              <PathGraph nodes={selected.path_nodes} />

              {/* Node list */}
              <div className="mt-4 space-y-2">
                {(selected.path_nodes || []).map((n, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-jaguar-dim border border-jaguar-border
                                    flex items-center justify-center text-[10px] font-mono text-jaguar-muted shrink-0">
                      {i + 1}
                    </div>
                    <div>
                      <span className="text-sm font-medium text-jaguar-text">{n.name}</span>
                      {n.role && <span className="text-jaguar-muted text-xs ml-2">{n.role}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {selected.notes && (
              <div className="card">
                <p className="label mb-2">Notes</p>
                <p className="text-sm text-jaguar-text leading-relaxed">{selected.notes}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {showAdd && (
        <AddPathModal onClose={() => setShowAdd(false)} onSave={savePath} />
      )}
    </div>
  )
}
