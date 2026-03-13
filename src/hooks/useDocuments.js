import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

export function useDocuments() {
  const { user } = useAuth()
  const [uploading, setUploading] = useState(false)
  const [docs,      setDocs]      = useState([])
  const [error,     setError]     = useState(null)

  async function fetchDocs() {
    if (!user) return
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    if (error) setError(error.message)
    else setDocs(data)
  }

  async function uploadFile(file) {
    if (!user) return { error: 'Not authenticated' }
    setUploading(true)
    setError(null)

    try {
      // 1. Upload to Supabase Storage
      const ext  = file.name.split('.').pop()
      const type = ext === 'pdf' ? 'pdf' : 'image'
      const path = `${user.id}/${Date.now()}-${file.name}`

      const { error: storageErr } = await supabase.storage
        .from('documents')
        .upload(path, file, { cacheControl: '3600', upsert: false })

      if (storageErr) throw storageErr

      // 2. Get public/signed URL
      const { data: urlData } = supabase.storage
        .from('documents')
        .getPublicUrl(path)

      // 3. Insert metadata into DB
      const { data, error: dbErr } = await supabase
        .from('documents')
        .insert({
          user_id:      user.id,
          name:         file.name,
          type,
          storage_path: path,
          public_url:   urlData?.publicUrl,
          size_bytes:   file.size,
        })
        .select()
        .single()

      if (dbErr) throw dbErr

      setDocs(prev => [data, ...prev])
      return { data }
    } catch (err) {
      setError(err.message)
      return { error: err.message }
    } finally {
      setUploading(false)
    }
  }

  async function deleteDoc(doc) {
    // Remove from storage
    await supabase.storage.from('documents').remove([doc.storage_path])
    // Remove from DB
    await supabase.from('documents').delete().eq('id', doc.id)
    setDocs(prev => prev.filter(d => d.id !== doc.id))
  }

  return { docs, uploading, error, fetchDocs, uploadFile, deleteDoc }
}
