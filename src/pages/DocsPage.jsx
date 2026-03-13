import { useState, useEffect, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { useDocuments } from '../hooks/useDocuments'
import {
  FileText, Image, Upload, Trash2, ExternalLink,
  AlertCircle, CheckCircle, Loader
} from 'lucide-react'

function formatBytes(bytes) {
  if (!bytes) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function formatDate(ts) {
  return new Date(ts).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  })
}

function DocRow({ doc, onDelete }) {
  const isPdf = doc.type === 'pdf'
  return (
    <div className="flex items-center gap-4 px-5 py-3.5 border-b border-jaguar-border
                    hover:bg-jaguar-dim transition-all group">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0
        ${isPdf ? 'bg-red-950 border border-red-900' : 'bg-blue-950 border border-blue-900'}`}>
        {isPdf
          ? <FileText size={16} className="text-red-400" />
          : <Image    size={16} className="text-blue-400" />
        }
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-jaguar-text truncate">{doc.name}</p>
        <p className="text-xs text-jaguar-muted font-mono">
          {formatBytes(doc.size_bytes)} · {formatDate(doc.created_at)}
        </p>
      </div>

      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        {doc.public_url && (
          <a href={doc.public_url} target="_blank" rel="noopener noreferrer"
            className="p-1.5 rounded-lg hover:bg-jaguar-border text-jaguar-muted hover:text-jaguar-text transition-all">
            <ExternalLink size={14} />
          </a>
        )}
        <button onClick={() => onDelete(doc)}
          className="p-1.5 rounded-lg hover:bg-red-950 text-jaguar-muted hover:text-red-400 transition-all">
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  )
}

export default function DocsPage() {
  const { docs, uploading, error, fetchDocs, uploadFile, deleteDoc } = useDocuments()
  const [uploadStatus, setUploadStatus] = useState(null) // null | 'success' | 'error'
  const [dragMsg,      setDragMsg]      = useState(null)

  useEffect(() => { fetchDocs() }, [])

  const onDrop = useCallback(async (accepted, rejected) => {
    if (rejected.length) {
      setDragMsg({ type: 'error', text: `${rejected[0].errors[0].message}` })
      setTimeout(() => setDragMsg(null), 3000)
      return
    }

    for (const file of accepted) {
      const result = await uploadFile(file)
      if (result.error) {
        setUploadStatus('error')
      } else {
        setUploadStatus('success')
      }
    }
    setTimeout(() => setUploadStatus(null), 3000)
  }, [uploadFile])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/png':  ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/webp': ['.webp'],
      'image/gif':  ['.gif'],
    },
    maxSize: 20 * 1024 * 1024, // 20 MB
    multiple: true,
  })

  const pdfs   = docs.filter(d => d.type === 'pdf')
  const images = docs.filter(d => d.type === 'image')

  return (
    <div className="page-enter p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-jaguar-text">Documents</h1>
        <p className="text-jaguar-muted text-sm mt-1">
          Upload pitch decks, financials, and images. Stored securely in your workspace.
        </p>
      </div>

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`rounded-2xl border-2 border-dashed transition-all duration-200 cursor-pointer mb-8
          flex flex-col items-center justify-center p-12 text-center
          ${isDragActive
            ? 'border-jaguar-cyan bg-jaguar-cyan bg-opacity-5'
            : 'border-jaguar-border hover:border-jaguar-muted'
          }`}
      >
        <input {...getInputProps()} />

        {uploading ? (
          <>
            <Loader size={32} className="text-jaguar-cyan animate-spin mb-3" />
            <p className="font-display font-medium text-jaguar-text">Uploading...</p>
          </>
        ) : uploadStatus === 'success' ? (
          <>
            <CheckCircle size={32} className="text-jaguar-cyan mb-3" />
            <p className="font-display font-medium text-jaguar-text">Uploaded successfully</p>
          </>
        ) : uploadStatus === 'error' || error ? (
          <>
            <AlertCircle size={32} className="text-red-400 mb-3" />
            <p className="font-display font-medium text-red-400">Upload failed</p>
            <p className="text-jaguar-muted text-xs mt-1">{error}</p>
          </>
        ) : (
          <>
            <Upload size={32} className={`mb-3 ${isDragActive ? 'text-jaguar-cyan' : 'text-jaguar-muted'}`} />
            <p className="font-display font-medium text-jaguar-text mb-1">
              {isDragActive ? 'Drop files here' : 'Drag & drop files here'}
            </p>
            <p className="text-jaguar-muted text-sm">or click to browse</p>
            <p className="text-jaguar-muted text-xs mt-3 font-mono">PDF · PNG · JPG · WEBP · GIF · max 20 MB</p>
          </>
        )}

        {dragMsg && (
          <p className={`text-xs mt-3 ${dragMsg.type === 'error' ? 'text-red-400' : 'text-jaguar-cyan'}`}>
            {dragMsg.text}
          </p>
        )}
      </div>

      {/* Document lists */}
      {docs.length === 0 ? (
        <div className="text-center py-12 text-jaguar-muted">
          <FileText size={36} className="mx-auto mb-3 text-jaguar-border" />
          <p className="text-sm">No documents yet. Upload your pitch deck to get started.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {pdfs.length > 0 && (
            <div className="card p-0 overflow-hidden">
              <div className="px-5 py-3 border-b border-jaguar-border flex items-center gap-2">
                <FileText size={14} className="text-red-400" />
                <span className="label mb-0">PDFs ({pdfs.length})</span>
              </div>
              {pdfs.map(doc => <DocRow key={doc.id} doc={doc} onDelete={deleteDoc} />)}
            </div>
          )}

          {images.length > 0 && (
            <div className="card p-0 overflow-hidden">
              <div className="px-5 py-3 border-b border-jaguar-border flex items-center gap-2">
                <Image size={14} className="text-blue-400" />
                <span className="label mb-0">Images ({images.length})</span>
              </div>
              {images.map(doc => <DocRow key={doc.id} doc={doc} onDelete={deleteDoc} />)}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
