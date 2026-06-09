import { useState, useEffect, useCallback } from 'react'
import { api } from '../lib/api'
import { useAuth } from '../contexts/AuthContext'

export function useProjects() {
  const { token } = useAuth()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    if (!token) return
    try {
      setLoading(true)
      const { data } = await api.projects.list(token)
      setProjects(data || [])
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => { load() }, [load])

  async function createProject(body) {
    const { data } = await api.projects.create(body, token)
    setProjects(prev => [data, ...prev])
    return data
  }

  async function deleteProject(id) {
    await api.projects.delete(id, token)
    setProjects(prev => prev.filter(p => p.id !== id))
  }

  return { projects, loading, error, reload: load, createProject, deleteProject }
}